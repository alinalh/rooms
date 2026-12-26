# Room Booking — итоговый проект

Сервис бронирования аудиторий: регистрация и вход, каталог с поиском и фильтрами, бронирование
с проверкой пересечений по времени, отмена своих броней, профиль пользователя и светлая/тёмная
темы.

Проект состоит из React-фронтенда на GitHub Pages и API на Fastify + Prisma + PostgreSQL,
развёрнутого на Render.

## Ссылки

- GitHub: <https://github.com/alinalh/rooms>
- Фронтенд (GitHub Pages): <https://alinalh.github.io/rooms/>
- Бэкенд (Render): <https://rooms-klpo.onrender.com>
- OpenAPI-спецификация: <https://rooms-klpo.onrender.com/openapi.json>

Фронтенд на GitHub Pages обращается к бэкенду на Render по HTTPS; в production моки
отключены (`VITE_USE_MOCKS=false`).

## Демо-доступ

- `demo@rooms.local` / `demo1234`
- `ivan@rooms.local` / `ivan1234`

Пользователи, аудитории и демо-брони создаются автоматически при старте бэкенда (seed).
Первый запрос после простоя Render может идти до минуты — это особенность бесплатного плана.

## Что сделано во фронтенде

### Библиотеки

- React 19 + TypeScript;
- Vite 8 — сборка и dev-сервер;
- MUI 9 (`@mui/material`, `@mui/icons-material`) + Emotion — компоненты, тема, адаптивность;
- React Router 7 — маршрутизация и защищённые маршруты;
- axios — HTTP-клиент;
- MSW 3 — моки API для локальной разработки и e2e-тестов;
- Vitest + React Testing Library — unit-тесты, Playwright — e2e.

### Структура

```text
frontend/src/
  api/         axios-клиент, методы auth/bookings/rooms, разбор ошибок API
  auth/        чтение и запись сессии в localStorage
  context/     AuthProvider — текущий пользователь и методы входа/выхода
  components/  Header, RoomsTable, RoomCard, RoomFilters, BookingForm,
               BookingsList, общие PageHeader/EmptyState/ErrorState/ConfirmDialog
  pages/       CatalogPage, BookingsPage, SettingsPage, LoginPage, RegisterPage
  router/      ProtectedRoute, PublicOnlyRoute
  layout/      AppLayout, фон и общая обвязка страниц
  theme/       MUI-тема и переключение светлой/тёмной темы
  ui/          SnackbarProvider
  mocks/       MSW-обработчики и in-memory «база» для разработки
  hooks/       небольшие общие хуки
  utils/       работа с датами и временем
```

### State-management

Глобального состояния в приложении немного, поэтому отдельная библиотека вроде Redux не
использовалась:

- авторизация и текущий пользователь — `AuthProvider` на React Context;
- тема — `ThemeModeProvider` (значение хранится в `localStorage`);
- уведомления — `SnackbarProvider`.

Данные страниц (каталог, списки броней, формы) живут в локальном состоянии компонентов.
Каталог загружает аудитории через `fetchAllRooms`, а поиск, фильтры и сортировка считаются
на клиенте через `useMemo`. Для учебного масштаба этого достаточно: глобальные данные — только
сессия и тема, а серверные данные нужны на одной странице.

### Маршрутизация

`BrowserRouter` использует basename из base Vite (`import.meta.env.BASE_URL`, на Pages
приложение живёт по пути `/rooms/`). `ProtectedRoute` не пускает неавторизованных на `/catalog`, `/bookings`,
`/settings` и запоминает, куда пользователь шёл, чтобы вернуть его туда после входа.
`PublicOnlyRoute` не даёт уже вошедшему открыть `/login` и `/register`. Неизвестные адреса
показывают страницу 404.

### Обработка ошибок и UX

- axios-клиент добавляет `Authorization: Bearer <token>` к каждому запросу;
- `getErrorMessage` достаёт человекочитаемый `detail` из Problem Details и отдельно показывает
  «Нет связи с сервером», если ответа нет;
- на страницах есть состояния загрузки (skeleton), ошибки с кнопкой повтора и пустого
  результата;
- формы валидируют поля до отправки, ошибки API показываются в форме и в snackbar;
- отмена брони выполняется через диалог подтверждения, чужие брони отменить нельзя;
- каталог адаптивен: на десктопе таблица, на мобильных — карточки;
- реализованы поиск, фильтры по статусу/вместимости/оборудованию, сортировка и карточка
  аудитории с подробностями;
- сборка для Pages создаёт `404.html` (SPA-fallback), чтобы прямые ссылки работали.

## Что сделано в бэкенде

### Библиотеки

- Fastify 5 + TypeScript;
- Prisma 6 + PostgreSQL;
- `@sinclair/typebox` и `@fastify/type-provider-typebox` — схемы и валидация запросов;
- `@fastify/jwt` — JWT-авторизация;
- `node:crypto` — `scrypt` для хеширования паролей;
- `@fastify/cors`, `@fastify/helmet`, `@fastify/rate-limit`;
- `@fastify/swagger` — OpenAPI-спецификация;
- Vitest — тесты API.

### Структура и данные

```text
backend/
  src/
    app.ts             сборка Fastify, плагины, общие обработчики ошибок, /api/users,
                       /api/rooms, /api/health, /openapi.json
    routes/auth.ts     регистрация, вход, /me
    routes/bookings.ts список, создание и отмена броней
    plugins/           Prisma и JWT-плагин с декоратором authenticate
    lib/               хеширование паролей, ошибки, seed демо-данных
    types.ts           TypeBox-схемы API
    seed.ts            запуск seed для production
  prisma/
    schema.prisma
    migrations/
    seed.ts
```

Модели Prisma: `User`, `Room`, `Booking`. У `Booking` есть связи с пользователем и аудиторией,
каскадное удаление и индексы по `(roomId, startsAt)` и `userId`. Пароли хранятся только в виде
`salt + scrypt`-хеша, поле `passwordHash` никогда не возвращается в ответах.

### Валидация и ошибки

- входные данные (тела, query, параметры) описаны TypeBox-схемами и проверяются Fastify;
- ошибки отдаются в формате Problem Details (`application/problem+json`), в том числе
  ошибки валидации и 404;
- глобальный обработчик преобразует `P2002` Prisma в 409, учитывает `statusCode` и не отдаёт
  стектрейсы;
- настроены rate limit (100 запросов в минуту), helmet, CORS для
  `https://alinalh.github.io` и `localhost`;
- CORS разрешает `GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS` — это важно для отмены брони
  и обновления профиля;
- `/api/health` проверяет базу запросом `SELECT 1` и возвращает 503, если PostgreSQL
  недоступна.

### Ручки

- `POST /api/auth/register`, `POST /api/auth/login`;
- `GET /api/auth/me`, `PATCH /api/auth/me`;
- `GET /api/bookings`, `POST /api/bookings`, `DELETE /api/bookings/:id`;
- `GET /api/rooms` — каталог с пагинацией;
- `GET /api/users`, `GET /api/health`, `GET /openapi.json`.

При создании брони сервер проверяет пересечение интервалов в транзакции и берёт автора из
JWT; отменить можно только свою бронь. Мутации возвращают 401 без токена.

### Миграции и тесты

Prisma-миграции применяются командой `prisma migrate deploy`; в production-Docker она
выполняется автоматически, затем запускается seed и сервер. В репозитории 21 тест API: они
проверяют авторизацию, профиль, создание/отмену броней, пересечение интервалов, запрет отмены
чужой брони, обработку ошибок и CORS preflight. Тесты используют `app.inject` и замоканную
Prisma, поэтому для них не нужна отдельная база.

## Как сейчас настроен CI/CD

В репозитории используются три GitHub Actions workflow (`main` — основная ветка).

| Workflow | Триггеры | Что делает |
| --- | --- | --- |
| **Backend CI** | push и PR в `main`, изменения в `backend/**` или самом workflow | Node 22, `npm ci`, lint, 21 тест Vitest. |
| **Frontend CI/CD** | push в `main` с изменениями в `frontend/**` или workflow; PR в `frontend/**`; `workflow_dispatch` | `build`: lint, 10 unit-тестов, сборка с `--base=/rooms/`, `VITE_API_URL` Render и `VITE_USE_MOCKS=false`; `e2e`: Playwright Chromium (12 сценариев); `deploy`: только для не-PR и только после успешных `build` и `e2e` — выкладывает `frontend/dist` на GitHub Pages. |
| **Stack E2E** | push в `main` при изменениях во `frontend/**`, `backend/**`, `nginx/**`, `compose.*.yaml` или workflow; любой PR в `main`; `workflow_dispatch` | Поднимает Docker Compose-стек (PostgreSQL + backend + frontend + NGINX), ждёт `/api/health`, запускает 5 smoke-тестов Playwright, при ошибке выгружает логи, сохраняет отчёт. |

**Render.** Сервис `rooms` привязан к ветке `main` и собирается из Dockerfile в `backend/`
(Root Directory — `backend`). В настройках сервиса включён Auto-Deploy, но при необходимости
используется **Manual Deploy**. Контейнер при старте выполняет
`prisma migrate deploy`, seed демо-данных и запускает Fastify. `DATABASE_URL` и `JWT_SECRET`
заданы в Environment сервиса Render, а не в репозитории. Health-check Render — `/api/health`.

**GitHub Pages.** Сборка фронтенда идёт с базовым путём `/rooms/` и переменной
`VITE_API_URL` (по умолчанию `https://rooms-klpo.onrender.com/api`; при необходимости её можно
переопределить переменной репозитория). Деплой выполняется официальным
`actions/deploy-pages@v4`.

Итоговая цепочка: push в `main` → проверки и тесты → сборка фронтенда → публикация на GitHub
Pages; бэкенд тем же коммитом обновляется на Render, применяет миграции и проходит
health-check. Секреты в репозиторий не коммитятся: `.env` в `.gitignore`, в публичных
`.env.production`/`.env.development` только URL API и флаг моков.

## Самая интересная тема

Мне больше всего понравилась тема **CI/CD и деплоя**. Было интересно проследить весь путь
изменения: коммит → GitHub Actions → тесты и сборка → Docker-образ → Render с PostgreSQL, а
фронтенд при этом попадает на GitHub Pages и обращается к живому API. Особенно запомнилось
разбираться с реальными проблемами: истёкшая бесплатная PostgreSQL на Render, неподходящий
CORS для `DELETE`/`PATCH` и холодный старт бесплатного сервиса. Это помогло понять, что
деплой — не одна кнопка, а цепочка, где нужно проверять каждый этап.

Специально развиваться в CI/CD дальше не планирую — для себя эту тему закрыла, но
полученный опыт точно пригодится в следующих проектах.

## Пожелания по курсу

Хотелось бы больше практики с **PostgreSQL и Prisma**: миграции, транзакции, индексы и
более сложные запросы. Ещё было бы полезно подробнее разобрать архитектуру фронтенда —
структуру React-приложения, выбор state-management и обработку ошибок на уровне приложения.
По остальным темам курса всё устроило, пожеланий нет.

## Проверка

- <https://rooms-klpo.onrender.com/api/health> → `{"ok":true}`;
- <https://rooms-klpo.onrender.com/api/users> → список пользователей из PostgreSQL;
- CORS для источника `https://alinalh.github.io` возвращает разрешённые методы
  `GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS`;
- на GitHub Pages работает вход `demo@rooms.local / demo1234`, загружается каталог и
  создаётся/отменяется бронь;
- последние коммиты в `main` проходят Backend CI, Frontend CI/CD и Stack E2E;
- в репозитории нет `.env`, паролей и API-ключей.

## Локальный запуск

```powershell
# фронтенд на моках
cd frontend
npm ci
npm run dev

# бэкенд + PostgreSQL через Docker
# из корня репозитория
docker compose -f compose.base.yaml -f compose.dev.yaml --env-file .env up -d --build db backend
```

Чтобы фронтенд ходил в локальный API вместо моков, создай `frontend/.env.local`:

```dotenv
VITE_USE_MOCKS=false
```

Vite проксирует `/api` на `http://localhost:3000`.

## Структура репозитория

```text
frontend/          React SPA, unit/e2e-тесты
backend/           Fastify API, Prisma, миграции, seed, тесты
nginx/             конфигурация NGINX для Docker-стека
.github/workflows/ CI/CD: backend, frontend, stack-e2e
compose.*.yaml     Docker Compose для локального стека
```
