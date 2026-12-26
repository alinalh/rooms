# Room Booking

Учебный full-stack проект: сервис бронирования аудиторий.
Фронтенд — React + TypeScript + MUI на GitHub Pages, API — Fastify + Prisma + PostgreSQL на Render.

## Ссылки

- Приложение: <https://alinalh.github.io/rooms/>
- API: <https://rooms-klpo.onrender.com>
- OpenAPI: <https://rooms-klpo.onrender.com/openapi.json>
- Репозиторий: <https://github.com/alinalh/rooms>

> Render free «засыпает» после простоя: первый запрос может идти 30–60 секунд.

## Демо-доступ

- `demo@rooms.local` / `demo1234`
- `ivan@rooms.local` / `ivan1234`

Эти аккаунты и демо-брони создаются автоматически при старте бэкенда (seed).

## Возможности

- регистрация, вход, выход, защищённые маршруты, профиль;
- каталог аудиторий: поиск, фильтры, сортировка, адаптивные карточки;
- бронирование с проверкой пересечений по времени;
- список броней, отмена только своих;
- светлая и тёмная темы;
- реальная PostgreSQL-база и JWT-авторизация;
- Swagger/OpenAPI, Problem Details для ошибок;
- CI: backend-тесты, frontend unit + e2e, сборка и деплой на GitHub Pages.

## Стек

- **Frontend:** React 19, TypeScript, Vite, MUI, React Router, axios, MSW (только для тестов/разработки).
- **Backend:** Fastify 5, Prisma 6, PostgreSQL, JWT, scrypt.
- **Инфраструктура:** Docker Compose, NGINX, GitHub Actions, Render.

## Локальный запуск

### Только фронтенд (на моках, без бэкенда)

```powershell
cd frontend
npm ci
npm run dev
```

Откроется `http://localhost:5173`. Моки включены в `.env.development`.

### Фронтенд + реальный бэкенд через Docker

Нужен запущенный Docker Desktop.

```powershell
# из корня репозитория
docker compose -f compose.base.yaml -f compose.dev.yaml --env-file .env up -d --build db backend
Invoke-RestMethod http://localhost:3000/api/health
```

Бэкенд сам применяет миграции и создаёт демо-данные. Затем фронтенд переключается на реальный API:

```powershell
cd frontend
Set-Content .env.local "VITE_USE_MOCKS=false"
npm run dev
```

Vite проксирует `/api` на `http://localhost:3000`. Чтобы вернуться на моки — удали
`frontend/.env.local` и перезапусти dev-сервер.

## Деплой

### Render (бэкенд + PostgreSQL)

В Render уже создан сервис `rooms`:

- runtime **Docker**, Root Directory `backend`, ветка `main`;
- URL: <https://rooms-klpo.onrender.com>;
- PostgreSQL подключена через переменную `DATABASE_URL`.

При старте контейнер выполняет `prisma migrate deploy`, seed демо-данных и запускает сервер,
поэтому после деплоя миграции и демо-данные применяются автоматически. Health-check — `/api/health`.

Рекомендуемые Environment Variables:

- `DATABASE_URL` — строка подключения PostgreSQL (Internal Database URL);
- `JWT_SECRET` — длинная случайная строка (если не задана, сервер использует стабильный
  секрет, производный от `DATABASE_URL`);
- `NODE_ENV=production`.

После push в `main` Render пересобирает сервис (если включён Auto-Deploy). Если авто-деплой
выключен — Render → сервис `rooms` → **Manual Deploy**.

**Важно:** бесплатный PostgreSQL на Render удаляется через 30 дней после создания. Если база
уже удалена, создай новую PostgreSQL и обнови `DATABASE_URL` в Environment сервиса.

### GitHub Pages (фронтенд)

1. Settings → Pages → Source: **GitHub Actions**.
2. Push в `main`.
3. Workflow `Frontend CI/CD` прогоняет lint, unit, e2e и собирает проект с
   `--base=/rooms/` и `VITE_API_URL=https://rooms-klpo.onrender.com/api`.
4. Deploy выкладывает `dist` на `https://alinalh.github.io/rooms/`.

Если API переедет на другой адрес — задай переменную репозитория `VITE_API_URL`
(Settings → Secrets and variables → Actions → Variables).

## Проверки

```powershell
# backend
cd backend
npm ci
npm run lint
npm test
npm run build

# frontend
cd ../frontend
npm ci
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Ожидаемо: backend — 20 тестов, frontend — 10 unit-тестов и 10 UI e2e-сценариев
(плюс 5 smoke-тестов Docker-стека).

## Структура

```text
frontend/   React SPA (GitHub Pages)
backend/    Fastify API, Prisma, миграции, seed, тесты
nginx/      конфиг NGINX для Docker-стека
.github/    CI: backend, frontend, stack-e2e
compose.*   Docker Compose для локального стека
```
