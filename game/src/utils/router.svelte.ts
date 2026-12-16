/**
 * Минимальный hash-роутер (без зависимостей).
 *
 * Именно hash, а не history API: в nginx location /game/ отдаёт статику через alias
 * и там нет `try_files ... /game/index.html`, поэтому /game/leaderboard вернул бы 404.
 * Hash-роут работает на текущем шлюзе и нужен, чтобы открыть таблицу лидеров
 * в отдельном окне одной ссылкой.
 */

export const ROUTES = {
  game: '/',
  leaderboard: '/leaderboard',
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];

export function normalizeRoute(hash: string | null | undefined): string {
  const raw = (hash ?? '').replace(/^#/, '').split('?')[0];
  if (!raw || raw === '/') return ROUTES.game;
  return raw.startsWith('/') ? raw : `/${raw}`;
}

let currentPath = $state(readPath());

function readPath(): string {
  if (typeof window === 'undefined') return ROUTES.game;
  return normalizeRoute(window.location.hash);
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    currentPath = readPath();
  });
}

export const router = {
  get path(): string {
    return currentPath;
  },
  go(to: string): void {
    if (typeof window === 'undefined') return;
    window.location.hash = normalizeRoute(to);
  },
  /** Ссылка на роут, пригодная для window.open (тот же index.html + другой hash). */
  urlFor(to: string): string {
    const { origin, pathname } = window.location;
    return `${origin}${pathname}#${normalizeRoute(to)}`;
  },
};

/**
 * Отдельное окно со списком лидеров. name-window повторно фокусируется браузером,
 * поэтому повторная кнопка не плодит копии.
 */
export function openLeaderboardWindow(features = 'width=600,height=820,menubar=no,toolbar=no'): Window | null {
  if (typeof window === 'undefined') return null;
  return window.open(router.urlFor(ROUTES.leaderboard), 'ks-leaderboard', features);
}
