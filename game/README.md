# KnowledgeStudgeon — Godot клиент (Web)

Исходники игры живут здесь, в монорепо. Готовый Web-бандл экспортируется в
`build/web/` и раздаётся nginx-гейтвеем по адресу **http://localhost:8080/game/**.
`build/` в gitignore — в репозитории только исходники.

## Структура

```
game/
├── project.godot        # корень Godot-проекта (создай/положи свой проект сюда)
├── scenes/  scripts/    # твои исходники
├── export_presets.cfg   # пресет Web (не коммитить credentials)
└── build/web/           # артефакты экспорта: index.html/.js/.wasm/.pck (gitignore)
```

## Разовая настройка в Godot 4.x

1. Открой `game/` как проект (или создай новый прямо здесь).
2. `Editor → Manage Export Templates → Download` — шаблоны для твоей версии Godot.
3. `Project → Export → Add… → Web`.
4. В пресете:
   - **Export path**: `build/web/index.html` (Godot сам допишет `.js/.wasm/.pck` рядом);
   - **Thread Support**: можно оставить включённым — гейтвей отдаёт COOP/COEP-заголовки,
     без которых браузер не запускает многопоточный экспорт. Если хочешь совсем просто —
     выключи, тогда SharedArrayBuffer не нужен.
5. Сохрани `export_presets.cfg`.

## Цикл разработки

```
поправил игру → Project → Export Project (Ctrl+E) → обновить браузер на localhost:8080/game/
```

Контейнеры перезапускать не нужно: `game/build/web/` примонтирован в gateway read-only,
файлы подменяются с хоста на лету.

## Запросы к API

Бэкенд доступен на том же origin — используй **относительные URL**, CORS не потребуется:

- `POST /api/v1/accounts`, `POST /api/v1/auth/token`, `GET /api/v1/me` … (player-session-service)
- `GET /api/v1/leaderboard?top=10&include-me=true` (leaderboard-service)

Пример (GDScript):

```gdscript
var http := HTTPRequest.new()
add_child(http)
http.request("http://localhost:8080/api/v1/leaderboard?top=10", [], false, HTTPClient.METHOD_GET)
```

В экспорт-сборке лучше читать базовый URL из `get_tree().get_meta()` / конфигурации,
чтобы локальная dev-сборка (Godot на хосте, `http://localhost:8080`) и продакшен
(`https://…`) задавались одной константой.

## Траблшутинг

| Симптом | Причина / решение |
|---|---|
| Консоль: «cross-origin isolation… SharedArrayBuffer» | Прогоняешь бандл не через гейтвей (например, `file://` или 8077-порт Godot). Открывай `localhost:8080/game/`. |
| Бесконечный «Stalling» на wasm | Нет `application/wasm` MIME или заголовков COOP/COEP — проверь, что gateway пересоздан после правки `nginx/nginx.conf` (`docker compose up -d gateway`). |
| 404 на /game/ | Ещё не делал экспорт: лежит заглушка. Экспортируй проект в `build/web/`. |
| Браузер показывает старую версию | Кэш: Ctrl+F5, либо добавь `?v=N` к URL. |
