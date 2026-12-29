# Room Booking — фронтенд

React + TypeScript + Vite + MUI. Деплоится на GitHub Pages, обращается к API на Render.

## Быстрый старт

```powershell
npm ci
npm run dev
```

По умолчанию в dev включены MSW-моки (`.env.development`), бэкенд не нужен.
Демо-доступ: `demo@rooms.local` / `demo1234`. Публичная регистрация отключена.

Чтобы работать с реальным API:

```powershell
Set-Content .env.local "VITE_USE_MOCKS=false"
npm run dev
```

Vite проксирует `/api` на `http://localhost:3000`. Удали `.env.local`, чтобы вернуть моки.

## Скрипты

| Команда | Что делает |
| --- | --- |
| `npm run dev` | Dev-сервер Vite |
| `npm run build` | Типы + сборка в `dist` + `404.html` для Pages |
| `npm run preview` | Просмотр сборки |
| `npm run lint` | oxlint |
| `npm test` | Unit-тесты (Vitest) |
| `npm run test:e2e` | Playwright на сборке с моками |
| `npm run test:e2e:stack` | Smoke Docker-стека |

## Переменные окружения

| Переменная | Назначение |
| --- | --- |
| `VITE_API_URL` | URL API; в production — Render |
| `VITE_USE_MOCKS` | `true` — MSW, `false` — реальный API |

- `.env.development` — моки включены;
- `.env.production` — моки выключены, API на Render;
- `.env.local` — личные настройки, в `.gitignore`.

## Тесты

Unit-тесты лежат рядом с кодом (`src/**/*.test.ts(x)`): 10 тестов. Playwright — `e2e/ui`
(12 UI-сценариев), smoke стека — `e2e/stack` (5 тестов). UI-e2e собирает приложение с
`VITE_USE_MOCKS=true`, поэтому бэкенд для них не нужен.

## Деплой

GitHub Actions собирает проект с `--base=/rooms/` и `VITE_API_URL` из `.env.production` или
переменной репозитория `VITE_API_URL`, затем публикует на GitHub Pages.
Подробности — в корневом [README](../README.md).
