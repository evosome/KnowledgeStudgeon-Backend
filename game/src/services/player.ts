import { request } from './http';
import type { MeResponseDto } from '../utils/types';

/** GET /api/v1/me — никнейм и пожизненная статистика (US4). */
export function fetchMe(): Promise<MeResponseDto> {
  return request<MeResponseDto>('/api/v1/me');
}
