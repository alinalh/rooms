# Room Booking — бэкенд

Fastify 5 + Prisma 6 + PostgreSQL. Реализует авторизацию и бронирование под контракт фронтенда:
JWT в заголовке `Authorization: Bearer`, ошибки в формате Problem Details.

## Что умеет

- `POST /api/auth/register`, `POST /api/auth/login` — регистрация и вход, возвращают `{ token, user }`;
- `GET /api/auth/me`, `PATCH /api/auth/me` — текущий пользователь и обновление профиля;
- `GET /api/bookings` — список броней с пагинацией (`page`, `pageSize`, `roomId`);
- `POST /api/bookings` — создать бронь, автор берётся из токена;
- `DELETE /api/bookings/:id` — отменить только свою бронь;
- `GET /api/rooms` — каталог (в ответе есть `pageSize`);
- `/api/health`, `/api/users`, `/openapi.json` — как раньше.

Пароли хранятся только как `scrypt`-хеш с солью. В ответах `passwordHash` не отдаётся.
Пересечения броней проверяются в транзакции.

## Запуск через Docker

Запусти только базу и бэкенд (Docker Desktop должен быть запущен):

```powershell
docker compose -f compose.base.yaml -f compose.dev.yaml --env-file .env up -d --build db backend
docker compose -f compose.base.yaml -f compose.dev.yaml --env-file .env exec backend npm run db:seed
```

Backend будет доступен на `http://localhost:3000` — этого достаточно, чтобы запустить фронтенд
на хосте и переключить его с моков (см. ниже). Если поднять весь `compose.dev.yaml`, появится ещё
NGINX на порту 80.

`compose.base.yaml` уже прокидывает `JWT_SECRET` (если в `.env` его нет — используется
dev-значение по умолчанию). Для продакшена обязательно задай свой длинный `JWT_SECRET`.

Демо-пользователи после seed:

- `demo@rooms.local` / `demo1234`;
- `ivan@rooms.local` / `ivan1234`.

## Деплой на Render

В корне репозитория лежит `render.yaml` (web-сервис + PostgreSQL). В Dockerfile для production
при старте выполняются `prisma migrate deploy`, `dist/seed.js` и запуск сервера, поэтому
миграции и демо-данные применяются автоматически. Подробности — в корневом README.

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
| `JWT_SECRET` | секрет подписи JWT; в production обязателен |
| `PORT` | порт (по умолчанию 3000) |

## Тесты

```powershell
npm run lint
npm test
npm run build
```

Тесты используют замоканную Prisma через `app.inject` — база для них не нужна. Покрыты
регистрация (хеширование пароля), вход, `/me`, обновление профиля, список/создание/отмена
броней, проверка пересечения и запрет отмены чужой брони.

## Переключить фронтенд с моков на API

В `frontend/.env.local` (файл в `.gitignore`):

```dotenv
VITE_USE_MOCKS=false
```

В dev-режиме Vite проксирует `/api` на `http://localhost:3000` — дополнительно менять
`VITE_API_URL` не нужно. Запусти бэкенд, затем `npm run dev` во фронтенде.

Для GitHub Pages нужен задеплоенный бэкенд: укажи его URL в `frontend/.env.production`
(`VITE_API_URL=...`). Пока бэкенд не задеплоен, страница входа на Pages работать не будет.
