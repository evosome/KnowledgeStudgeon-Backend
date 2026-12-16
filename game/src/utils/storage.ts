/**
 * Единственное место, где клиент хранит refresh-токен (Auth.md):
 * access — только в памяти страницы, refresh — в localStorage, чтобы пережить
 * перезагрузку. Ограничение эпика осознанное: потеря refresh = потеря аккаунта.
 */

const REFRESH_TOKEN_KEY = 'ks.refreshToken';

function safeStorage(): Storage | null {
  try {
    return globalThis.window?.localStorage ?? null;
  } catch {
    // приватный режим / заблокированные cookies — доступ к localStorage бросает исключение
    return null;
  }
}

export const storage = {
  readRefreshToken(): string | null {
    return safeStorage()?.getItem(REFRESH_TOKEN_KEY) ?? null;
  },
  writeRefreshToken(token: string): void {
    safeStorage()?.setItem(REFRESH_TOKEN_KEY, token);
  },
  clearRefreshToken(): void {
    safeStorage()?.removeItem(REFRESH_TOKEN_KEY);
  },
};
