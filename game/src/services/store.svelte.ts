/**
 * Стор приложения на Svelte 5 runes: токены, профиль, сессия, ошибки.
 * Компоненты читают поля и вызывают действия — бизнес-логика не дублируется в UI.
 */

import { ApiError, configureAuthBridge } from './http';
import { logoutAccount, refreshTokens, registerAccount } from './auth';
import { fetchMe } from './player';
import { completeLevel as completeLevelRequest, createSession, getCurrentSession } from './session';
import { storage } from '../utils/storage';
import type { CompletionResponseDto, MeResponseDto, NodeStateViewDto, SessionResponseDto, TokenPairDto } from '../utils/types';

export type GamePhase = 'booting' | 'anonymous' | 'ready';

function describe(error: unknown): string {
  if (error instanceof ApiError) {
    const detail = error.detail ? ` — ${error.detail}` : '';
    return `${error.message}${detail} (${error.code})`;
  }
  return error instanceof Error ? error.message : 'Неизвестная ошибка';
}

/** Ответ /completions точечно обновляет снапшот: не тянем весь roadmap заново. */
function applyCompletion(session: SessionResponseDto, result: CompletionResponseDto): SessionResponseDto {
  const nodeStates: Record<string, NodeStateViewDto> = { ...session.nodeStates };
  const now = new Date().toISOString();
  nodeStates[result.nodeId] = { ...nodeStates[result.nodeId], state: 'PASSED', completedAt: now };
  for (const unlockedId of result.nextUnlocked ?? []) {
    if (nodeStates[unlockedId]?.state === 'LOCKED') {
      nodeStates[unlockedId] = { ...nodeStates[unlockedId], state: 'AVAILABLE', availableAt: now };
    }
  }
  return { ...session, score: result.sessionScore, status: result.sessionStatus, nodeStates };
}

class GameStore {
  phase: GamePhase = $state('booting');
  me: MeResponseDto | null = $state(null);
  session: SessionResponseDto | null = $state(null);
  error: string | null = $state(null);
  authError: string | null = $state(null);
  suggestions: string[] = $state([]);
  busy = $state(false);

  /** access — только память страницы (Auth.md); refresh — localStorage. */
  accessToken: string | null = $state(null);
  refreshToken: string | null = $state(null);

  #initialized = false;
  #inflightRefresh: Promise<boolean> | null = null;

  get isAuthenticated(): boolean {
    return this.accessToken !== null || this.me !== null;
  }

  /** Инициализация один раз: мост http -> auth и восстановление сессии по refresh. */
  init(): void {
    if (this.#initialized) return;
    this.#initialized = true;
    configureAuthBridge({
      accessToken: () => this.accessToken,
      refresh: () => this.#rotateRefresh(),
      signedOut: () => this.#clearTokens(),
    });
    this.refreshToken = storage.readRefreshToken();
    void this.bootstrap();
  }

  #applyTokens(pair: TokenPairDto): void {
    this.accessToken = pair.accessToken;
    this.refreshToken = pair.refreshToken;
    storage.writeRefreshToken(pair.refreshToken);
  }

  #clearTokens(): void {
    this.accessToken = null;
    this.refreshToken = null;
    storage.clearRefreshToken();
  }

  /** Single-flight: параллельные 401 не должны устроить шторм rotation'ов. */
  #rotateRefresh(): Promise<boolean> {
    if (!this.#inflightRefresh) {
      this.#inflightRefresh = (async () => {
        const token = this.refreshToken;
        if (!token) return false;
        try {
          const pair = await refreshTokens(token);
          this.#applyTokens(pair);
          return true;
        } catch {
          this.#clearTokens();
          return false;
        }
      })();
    }
    return this.#inflightRefresh;
  }

  /** Старт: есть refresh -> ротация и загрузка данных, иначе экран входа. */
  async bootstrap(): Promise<void> {
    if (!this.refreshToken) {
      this.phase = 'anonymous';
      return;
    }
    this.busy = true;
    const restored = await this.#rotateRefresh();
    this.busy = false;
    if (!restored) {
      this.phase = 'anonymous';
      return;
    }
    await this.loadAll();
  }
  /** Профиль + текущая сессия; 401 здесь значит «сессия потеряна». */
  async loadAll(): Promise<void> {
    this.error = null;
    try {
      this.me = await fetchMe();
      this.session = await getCurrentSession();
      this.phase = 'ready';
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        this.#clearTokens();
        this.me = null;
        this.session = null;
        this.phase = 'anonymous';
        return;
      }
      this.error = describe(error);
      this.phase = 'ready';
    }
  }

  async login(nickname: string): Promise<void> {
    this.busy = true;
    this.authError = null;
    this.suggestions = [];
    try {
      const response = await registerAccount(nickname.trim());
      this.#applyTokens(response);
      await this.loadAll();
    } catch (error) {
      this.authError = describe(error);
      this.suggestions = error instanceof ApiError ? error.suggestions : [];
    } finally {
      this.busy = false;
    }
  }

  async signOut(): Promise<void> {
    const token = this.refreshToken;
    this.#clearTokens();
    this.me = null;
    this.session = null;
    this.phase = 'anonymous';
    this.error = null;
    if (!token) return;
    try {
      await logoutAccount(token);
    } catch {
      // отзыв сервера не важен для UI: локально токены уже стёрты
    }
  }

  /** POST /me/sessions: старая ACTIVE -> ABANDONED (US2). */
  async startSession(): Promise<void> {
    this.busy = true;
    this.error = null;
    try {
      this.session = await createSession();
    } catch (error) {
      this.error = describe(error);
    } finally {
      this.busy = false;
    }
  }

  async completeLevel(nodeId: string): Promise<void> {
    if (!this.session) return;
    this.busy = true;
    this.error = null;
    try {
      const result = await completeLevelRequest(this.session.id, nodeId);
      this.session = applyCompletion(this.session, result);
      if (this.me) {
        this.me = { ...this.me, totalScore: result.totalScore, levelsPassed: result.levelsPassed };
      }
    } catch (error) {
      this.error = describe(error);
    } finally {
      this.busy = false;
    }
  }

  async retry(): Promise<void> {
    await this.loadAll();
  }
}

export const game = new GameStore();
