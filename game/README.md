# KnowledgeStudgeon — игровой клиент

Svelte 5 + Vite (SPA, без SSR и без роутер/граф-библиотек). Структура:

```
src/
├── pages/        LoginPage (никнейм) · GamePage (дорожная карта + игрок) · LeaderboardPage (отдельное окно)
├── components/   PlayerCard · RoadmapGraph · RoadmapNode · NodeInspector
│                 LeaderboardTable · LeaderboardMe · ErrorBanner · StateBadge
├── services/     http (fetch + 401→refresh) · auth · player · session · leaderboard · store.svelte.ts
└── utils/        router.svelte.ts (hash-роутер) · graph-layout (раскладка DAG) · format · storage · types
```

## Команды

```bash
npm install
npm run dev      # http://localhost:5173 — /api проксируется на VITE_API_TARGET (по умолчанию :8080)
npm run check    # svelte-check
npm run build    # -> build/web (монтируется в nginx как /game/)
```

Инфраструктура (`docker compose up -d postgres kafka redis app leaderboard gateway`) поднимает шлюз на
`:8080`; клиент отдаётся с того же origin, поэтому `VITE_API_BASE_URL` оставляем пустым: запросы идут на
`/api/v1/...` того же хоста.

## Как в это попасть

| Способ | URL |
|---|---|
| Через шлюз (после `npm run build` + `docker compose up -d gateway`) | http://localhost:8080/ → 301 на `/game/` |
| В разработке (бэкенд проксируется) | http://localhost:5173/ |

`build/` в `.gitignore`, поэтому перед `docker compose up` нужно собрать клиент локально.

## Что где берётся

| Данные | Эндпоинт |
|---|---|
| никнейм, очки, пройденные уровни | `GET /api/v1/me` |
| дорожная карта (граф уровней + состояния) | `GET /api/v1/me/sessions/current`, `POST /api/v1/me/sessions` |
| прохождение уровня | `POST /api/v1/me/sessions/{id}/levels/{nodeId}/completions` |
| таблицы лидеров | `GET /api/v1/leaderboard?top&include-me` (leaderboard-service через шлюз) |

## Заметки по реализации

- **Отдельное окно лидербордов.** `window.open` на `…/game/#/leaderboard`; если браузер заблокировал
  попап, происходит переход по hash в текущем окне. Настройки (размер `top`, «показать меня»,
  автообновление раз в 30 с) живут в самой странице.
- **Hash-роутер, а не history API** — исторически из-за отсутствия `try_files` в старом конфиге шлюза;
  сейчас `nginx.conf` отдаёт SPA-фолбэк, но hash оставлен, чтобы deep-link работал на любом статик-хосте.
- **Auth.** Пароля в Epic 001 нет: `POST /accounts` по никнейму выдаёт пару токенов, дальше клиент
  хранит refresh в `localStorage` и ротирует его; access живёт только в памяти страницы.
  При 401 слой `http.ts` один раз ротирует refresh (single-flight) и повторяет запрос.
- **Граф.** `graph-layout.ts` раскладывает DAG по `tier` (колонки), порядок внутри слоя — barycenter
  по предкам, рёбра из `next[]`; узлы `LOCKED/AVAILABLE/PASSED` раскрашены, клик по `AVAILABLE` →
  отправка завершения уровня.
- **COOP/COEP из шлюза убраны**: они были нужны threaded Godot-экспорту (SharedArrayBuffer),
  Svelte-клиенту они только мешали бы грузить кросс-доменные ресурсы.
