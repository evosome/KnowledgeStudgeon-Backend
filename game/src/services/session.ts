import { ApiError, request } from './http';
import type { CompletionResponseDto, SessionResponseDto } from '../utils/types';

/** 404 NO_ACTIVE_SESSION — штатная ситуация: игрок ещё не начинал сессию. */
export async function getCurrentSession(): Promise<SessionResponseDto | null> {
  try {
    return await request<SessionResponseDto>('/api/v1/me/sessions/current');
  } catch (error) {
    if (error instanceof ApiError && (error.code === 'NO_ACTIVE_SESSION' || error.status === 404)) {
      return null;
    }
    throw error;
  }
}

/** POST /api/v1/me/sessions — старая ACTIVE-сессия станет ABANDONED (US2). */
export function createSession(): Promise<SessionResponseDto> {
  return request<SessionResponseDto>('/api/v1/me/sessions', { method: 'POST', body: {} });
}

/** POST .../levels/{nodeId}/completions — время сервера, тело пустое. */
export function completeLevel(sessionId: string, nodeId: string): Promise<CompletionResponseDto> {
  return request<CompletionResponseDto>(
    `/api/v1/me/sessions/${encodeURIComponent(sessionId)}/levels/${encodeURIComponent(nodeId)}/completions`,
    { method: 'POST', body: {} },
  );
}
