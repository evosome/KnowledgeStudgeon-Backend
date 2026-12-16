/**
 * Единая точка выхода в API через шлюз (nginx :8080):
 * /api/v1/leaderboard -> leaderboard-service, остальное -> player-session-service.
 * Для клиента это один origin, поэтому базовый URL по умолчанию пустой.
 */

import type { ApiErrorDto } from '../utils/types';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
const DEFAULT_TIMEOUT_MS = 10_000;

/** Ошибка в формате API Conventions: title/status/code/detail/suggestions. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly detail: string | null;
  readonly suggestions: string[];

  constructor(code: string, status: number, message: string, detail: string | null = null, suggestions: string[] = []) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.detail = detail;
    this.suggestions = suggestions;
  }
}

export interface AuthBridge {
  accessToken(): string | null;
  /** Ротация refresh; false, если восстановить сессию не удалось. */
  refresh(): Promise<boolean>;
  signedOut(): void;
}

let authBridge: AuthBridge | null = null;

/** Мост к стору настраивает store.svelte.ts — так http не зависит от стора. */
export function configureAuthBridge(bridge: AuthBridge | null): void {
  authBridge = bridge;
}

interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  /** false — эндпоинты без токена (accounts, auth/token, auth/logout). */
  auth?: boolean;
  timeoutMs?: number;
}

async function safeJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function toApiError(status: number, payload: unknown): ApiError {
  if (payload && typeof payload === 'object' && 'code' in payload) {
    const body = payload as Partial<ApiErrorDto>;
    return new ApiError(
      body.code ?? 'UNKNOWN_ERROR',
      body.status ?? status,
      body.title ?? `Запрос завершился со статусом ${status}`,
      body.detail ?? null,
      Array.isArray(body.suggestions) ? body.suggestions : [],
    );
  }
  return new ApiError('HTTP_ERROR', status, `Запрос завершился со статусом ${status}`);
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true, timeoutMs = DEFAULT_TIMEOUT_MS } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const token = authBridge?.accessToken() ?? null;
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (error) {
    const aborted = error instanceof DOMException && error.name === 'AbortError';
    throw new ApiError('NETWORK_ERROR', 0, aborted ? 'Сервис не ответил вовремя' : 'Сервис недоступен');
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 204) return undefined as T;

  const payload = await safeJson(response);

  if (!response.ok) {
    // access живёт 30 минут: при 401 один раз ротируем refresh и повторяем запрос
    if (response.status === 401 && auth && authBridge) {
      const restored = await authBridge.refresh();
      if (restored) {
        const retried = await request<T>(path, { ...options, auth: true });
        return retried;
      }
      authBridge.signedOut();
    }
    throw toApiError(response.status, payload);
  }

  return payload as T;
}
