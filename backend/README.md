# Room Booking — бэкенд

Fastify 5 + Prisma 6 + PostgreSQL. Реализует авторизацию и бронирование под контракт фронтенда:
JWT в заголовке `Authorization: Bearer`, ошибки в формате Problem Details.

## Что умеет

- `POST /api/auth/login` — вход по готовому аккаунту, возвращает `{ token, user }`;
- публичная регистрация отключена: пользователи создаются только через seed;
- `GET /api/auth/me`, `PATCH /api/auth/me` — текущий пользователь и обновление профиля;
- `GET /api/bookings` — список броней с пагинацией (`page`, `pageSize`, `roomId`);
- `POST /api/bookings` — создать бронь, автор берётся из токена;
- `DELETE /api/bookings/:id` — отменить только свою бронь;
- `GET /api/rooms` — каталог (в ответе есть `pageSize`);
- `/api/health`, `/api/users`, `/openapi.json` — как раньше.

Пароли хранятся только как `scrypt`-хеш с солью. В ответах `passwordHash` не отдаётся.
Пересечения броней проверяются в транзакции.

## Деплой на Render

Сервис `rooms` уже привязан к репозиторию: Docker, Root Directory `backend`, ветка `main`.
В Dockerfile для production при старте выполняются `prisma migrate deploy`, `dist/seed.js` и
запуск сервера, поэтому миграции и демо-данные применяются автоматически. Подробности — в
корневом README.

## Запуск через Docker

Из корня репозитория (файлы `compose.base.yaml` + `compose.dev.yaml`):

```powershell
docker compose -f compose.base.yaml -f compose.dev.yaml --env-file .env up -d --build db backend
Invoke-RestMethod http://localhost:3000/api/health
```

Демо-пользователи после seed:

- `demo@rooms.local` / `demo1234`;
- `ivan@rooms.local` / `ivan1234`.

## Запуск без Docker

Нужен PostgreSQL и переменные окружения `DATABASE_URL` и `JWT_SECRET`:

```powershell
cd backend
npm ci
$env:DATABASE_URL = "postgresql://пользователь:пароль@localhost:5432/база?schema=public"
$env:JWT_SECRET = "длинная-случайная-строка"
npm run db:deploy
npm run db:seed
npm run dev
```

Сервер слушает `http://localhost:3000`.

## Переменные окружения

| Переменная | Назначение |
| --- | --- |
| `DATABASE_URL` | строка подключения к PostgreSQL |
| `JWT_SECRET` | секрет подписи JWT; рекомендуется задать в окружении |
| `PORT` | порт (по умолчанию 3000) |

## Тесты

```powershell
npm run lint
npm test
npm run build
```

Тесты (20 сценариев) используют замоканную Prisma через `app.inject` — база для них не нужна.
Покрыты вход, `/me`, обновление профиля, список/создание/отмена броней, проверка пересечения,
запрет отмены чужой брони, CORS preflight и отключение публичной регистрации.

## Переключить фронтенд с моков на API

В `frontend/.env.local` (файл в `.gitignore`):

```dotenv
VITE_USE_MOCKS=false
```

В dev-режиме Vite проксирует `/api` на `http://localhost:3000` — дополнительно менять
`VITE_API_URL` не нужно. Запусти бэкенд, затем `npm run dev` во фронтенде.

Для GitHub Pages используется бэкенд `https://rooms-klpo.onrender.com`; он уже указан в
`frontend/.env.production`.
