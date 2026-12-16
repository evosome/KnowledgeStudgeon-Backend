/**
 * TS-модели ровно по DTO бэкенда:
 * - backend/.../sessions/features/create/models/SessionResponse.java
 * - backend/.../me/features/fetch/models/MeResponse.java
 * - leaderboard/app/models/schemas.py
 * - docs/.../API Conventions.md (camelCase, ошибки)
 */

export type NodeStateType = 'LOCKED' | 'AVAILABLE' | 'PASSED';
export type SessionStatus = 'ACTIVE' | 'COMPLETED' | 'ABANDONED';

export interface RoadmapNodeDto {
  id: string;
  tier: number;
  catalogLevelId: string;
  next: string[];
}

export interface RoadmapDto {
  catalogVersion: string;
  nodes: RoadmapNodeDto[];
}

export interface NodeStateViewDto {
  state: NodeStateType;
  availableAt?: string | null;
  completedAt?: string | null;
}

/** POST /api/v1/me/sessions (201) и GET /api/v1/me/sessions/current (200). */
export interface SessionResponseDto {
  id: string;
  status: SessionStatus;
  startedAt: string;
  finishedAt: string | null;
  abandonedAt: string | null;
  score: number;
  roadmap: RoadmapDto;
  nodeStates: Record<string, NodeStateViewDto>;
}

export interface PlayerInfoDto {
  id: string;
  nickname: string;
}

/** GET /api/v1/me */
export interface MeResponseDto {
  id: string;
  nickname: string;
  totalScore: number;
  levelsPassed: number;
  createdAt: string;
}

export interface TokenPairDto {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

/** POST /api/v1/accounts (201). */
export interface RegisterResponseDto extends TokenPairDto {
  player: PlayerInfoDto;
}

/** POST /api/v1/me/sessions/{id}/levels/{nodeId}/completions (200). */
export interface CompletionResponseDto {
  nodeId: string;
  state: NodeStateType;
  points: number;
  sessionScore: number;
  totalScore: number;
  levelsPassed: number;
  sessionStatus: SessionStatus;
  nextUnlocked: string[];
}

export interface LeaderboardEntryDto {
  rank: number;
  playerId: string;
  nickname: string;
  totalScore: number;
  levelsPassed: number;
}

export interface MeEntryDto {
  rank: number;
  totalScore: number;
  levelsPassed: number;
}

/** GET /api/v1/leaderboard */
export interface LeaderboardResponseDto {
  entries: LeaderboardEntryDto[];
  me: MeEntryDto | null;
}

/** Тело ошибки из API Conventions. */
export interface ApiErrorDto {
  title: string;
  status: number;
  code: string;
  detail?: string | null;
  suggestions?: string[] | null;
}
