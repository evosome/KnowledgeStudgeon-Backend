import { request } from './http';
import type { LeaderboardResponseDto } from '../utils/types';

export interface LeaderboardQuery {
  /** default 10, max 100 — валидация на сервисе (VALIDATION_ERROR). */
  top?: number;
  includeMe?: boolean;
}

/** GET /api/v1/leaderboard (leaderboard-service через шлюз). */
export function fetchLeaderboard({ top = 10, includeMe = false }: LeaderboardQuery = {}): Promise<LeaderboardResponseDto> {
  const params = new URLSearchParams({ top: String(top) });
  if (includeMe) params.set('include-me', 'true');
  return request<LeaderboardResponseDto>(`/api/v1/leaderboard?${params.toString()}`);
}
