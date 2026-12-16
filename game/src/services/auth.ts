/**
 * Auth-эндпоинты (Endpoints.md). Пароля в Epic 001 нет: «вход» = регистрация по
 * nickname, дальше сессия поддерживается ротацией refresh-токена.
 */

import { request } from './http';
import type { RegisterResponseDto, TokenPairDto } from '../utils/types';

export function registerAccount(nickname: string): Promise<RegisterResponseDto> {
  return request<RegisterResponseDto>('/api/v1/accounts', {
    method: 'POST',
    body: { nickname },
    auth: false,
  });
}

export function refreshTokens(refreshToken: string): Promise<TokenPairDto> {
  return request<TokenPairDto>('/api/v1/auth/token', {
    method: 'POST',
    body: { refreshToken },
    auth: false,
  });
}

export function logoutAccount(refreshToken: string): Promise<void> {
  return request<void>('/api/v1/auth/logout', {
    method: 'POST',
    body: { refreshToken },
    auth: false,
  });
}

/** nickname: 3–20 символов [a-zA-Z0-9_] — та же граница, что у NicknameValidator. */
export const NICKNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;

export function validateNickname(nickname: string): string | null {
  const value = nickname.trim();
  if (!value) return 'Укажите никнейм';
  if (!NICKNAME_PATTERN.test(value)) return 'Никнейм: 3–20 символов, латиница, цифры или _';
  return null;
}
