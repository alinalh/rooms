import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { Type as T } from '@sinclair/typebox'
import { buildApp } from '../src/app.js'
import { hashPassword } from '../src/lib/password.js'

// Фейковый Prisma: только те методы, которые вызывают наши маршруты.
// vi.hoisted нужен, потому что vi.mock ниже Vitest поднимает в самое начало файла,
// выше всех import и объявлений переменных.
const prisma = vi.hoisted(() => ({
  user: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  room: {
    findMany: vi.fn(),
    count: vi.fn(),
    findUnique: vi.fn(),
  },
  booking: {
    findMany: vi.fn(),
    count: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    delete: vi.fn(),
  },
  $transaction: vi.fn(),
  $queryRaw: vi.fn(),
  $disconnect: vi.fn(),
}))

// Подменяем Prisma-плагин целиком: вместо подключения к Postgres он кладёт в app.prisma наш фейк
vi.mock('../src/plugins/prisma.js', async () => {
  const { default: fp } = await import('fastify-plugin')
  return {
    default: fp(async (app) => {
      app.decorate('prisma', prisma)
    }),
  }
})

let app: Awaited<ReturnType<typeof buildApp>>

beforeEach(async () => {
  // Транзакция просто передаёт управление колбэку с тем же моком Prisma
  prisma.$transaction.mockImplementation(async (callback: (tx: typeof prisma) => unknown) =>
    callback(prisma),
  )
  app = await buildApp({ logger: false })
})

afterEach(async () => {
  await app.close()
})

describe('GET /api/health', () => {
  it('возвращает ok: true, если база отвечает', async () => {
    prisma.$queryRaw.mockResolvedValue([{ '?column?': 1 }])

    const res = await app.inject({ method: 'GET', url: '/api/health' })

    expect(res.statusCode).toBe(200)
    expect(res.json()).toEqual({ ok: true })
  })

  it('возвращает 503 в формате Problem Details, если база недоступна', async () => {
    prisma.$queryRaw.mockRejectedValue(new Error('connection refused'))

    const res = await app.inject({ method: 'GET', url: '/api/health' })

    expect(res.statusCode).toBe(503)
    expect(res.headers['content-type']).toContain('application/problem+json')
    expect(res.json()).toMatchObject({ status: 503, detail: 'Database ping failed' })
  })
})

describe('GET /api/users', () => {
  it('отдаёт только поля из схемы ответа', async () => {
    prisma.user.findMany.mockResolvedValue([
      { id: 'u-1', email: 'alice@example.com', passwordHash: 'secret' },
    ])

    const res = await app.inject({ method: 'GET', url: '/api/users' })

    expect(res.statusCode).toBe(200)
    expect(res.json()).toEqual([{ id: 'u-1', email: 'alice@example.com' }])
    expect(prisma.user.findMany).toHaveBeenCalledWith({ select: { id: true, email: true } })
  })
})

describe('GET /api/rooms', () => {
  it('возвращает страницу аудиторий и применяет пагинацию', async () => {
    const room = { id: 'r-1', code: '101', name: 'Лекционная', capacity: 120, equipment: ['wifi'], status: 'available' }
    prisma.room.findMany.mockResolvedValue([room])
    prisma.room.count.mockResolvedValue(41)

    const res = await app.inject({ method: 'GET', url: '/api/rooms?page=3' })

    expect(res.statusCode).toBe(200)
    expect(res.json()).toEqual({ items: [room], page: 3, pageSize: 20, total: 41 })
    // страница 3 при размере 20 → пропускаем 40 записей
    expect(prisma.room.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 40, take: 20 })
    )
  })

  it('отвечает 400, если page меньше 1', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/rooms?page=0' })

    expect(res.statusCode).toBe(400)
    expect(res.headers['content-type']).toContain('application/problem+json')
  })
})

describe('обработка ошибок', () => {
  it('отвечает 404 в формате Problem Details на неизвестный маршрут', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/unknown' })

    expect(res.statusCode).toBe(404)
    expect(res.json()).toEqual({
      type: 'about:blank',
      title: 'Not Found',
      status: 404,
      detail: 'Route GET /api/unknown not found',
      instance: '/api/unknown',
    })
  })

  it('превращает ошибку валидации в 400 с полем errorsText', async () => {
    // Временный маршрут со схемой. До первого inject приложение ещё можно дополнять
    app.get(
      '/api/echo',
      { schema: { querystring: T.Object({ n: T.Integer() }) } },
      async (req) => req.query
    )

    const res = await app.inject({ method: 'GET', url: '/api/echo?n=abc' })

    expect(res.statusCode).toBe(400)
    expect(res.json()).toMatchObject({
      status: 400,
      title: 'Bad Request',
      errorsText: 'must be integer',
    })
  })
})

describe('CORS', () => {
  it('разрешает запросы с localhost', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/health',
      headers: { origin: 'http://localhost:5173' },
    })

    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173')
  })

  it('разрешает запросы с GitHub Pages', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/health',
      headers: { origin: 'https://alinalh.github.io' },
    })

    expect(res.headers['access-control-allow-origin']).toBe('https://alinalh.github.io')
  })

  it('не разрешает запросы с чужого домена', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/health',
      headers: { origin: 'https://evil.example' },
    })

    expect(res.headers['access-control-allow-origin']).toBeUndefined()
  })
  it('разрешает preflight для отмены брони и обновления профиля', async () => {
    const res = await app.inject({
      method: 'OPTIONS',
      url: '/api/bookings/abc',
      headers: {
        origin: 'https://alinalh.github.io',
        'access-control-request-method': 'DELETE',
        'access-control-request-headers': 'authorization',
      },
    })

    expect(res.statusCode).toBe(204)
    expect(res.headers['access-control-allow-methods']).toContain('DELETE')
    expect(res.headers['access-control-allow-methods']).toContain('PATCH')
  })
})

describe('Авторизация', () => {
  const demoUser = {
    id: 'u-1',
    name: 'Мария Петрова',
    email: 'demo@rooms.local',
    avatarUrl: null,
  }

  it('регистрирует пользователя и не отдаёт хеш пароля', async () => {
    prisma.user.findUnique.mockResolvedValue(null)
    prisma.user.create.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
      id: 'u-1',
      ...data,
      avatarUrl: null,
    }))

    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { name: 'Мария Петрова', email: 'Demo@Rooms.local', password: 'password123' },
    })

    expect(res.statusCode).toBe(201)
    const body = res.json()
    expect(body.token).toBeTruthy()
    expect(body.user).toMatchObject({ id: 'u-1', email: 'demo@rooms.local', name: 'Мария Петрова' })
    expect(body.user).not.toHaveProperty('passwordHash')

    const saved = prisma.user.create.mock.calls[0][0].data
    expect(saved.email).toBe('demo@rooms.local')
    expect(saved.passwordHash).toMatch(/^scrypt\$/)
    expect(saved.passwordHash).not.toContain('password123')
  })

  it('не даёт зарегистрировать занятый email', async () => {
    prisma.user.findUnique.mockResolvedValue(demoUser)

    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { name: 'Другой человек', email: 'demo@rooms.local', password: 'password123' },
    })

    expect(res.statusCode).toBe(409)
    expect(res.json()).toMatchObject({ status: 409 })
  })

  it('входит по верному паролю и не пускает с неверным', async () => {
    const passwordHash = await hashPassword('password123')
    prisma.user.findUnique.mockResolvedValue({ ...demoUser, passwordHash })

    const ok = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'demo@rooms.local', password: 'password123' },
    })
    expect(ok.statusCode).toBe(200)
    expect(ok.json().token).toBeTruthy()

    const bad = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'demo@rooms.local', password: 'wrong-password' },
    })
    expect(bad.statusCode).toBe(401)
    expect(bad.json().detail).toBe('Неверный email или пароль')
  })

  it('возвращает текущего пользователя по токену', async () => {
    prisma.user.findUnique.mockResolvedValue(demoUser)
    const token = app.jwt.sign({ sub: 'u-1' })

    const unauthorized = await app.inject({ method: 'GET', url: '/api/auth/me' })
    expect(unauthorized.statusCode).toBe(401)

    const res = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: { authorization: `Bearer ${token}` },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json()).toEqual({
      id: 'u-1',
      name: 'Мария Петрова',
      email: 'demo@rooms.local',
    })
  })

  it('обновляет профиль', async () => {
    prisma.user.findUnique.mockResolvedValue(demoUser)
    prisma.user.update.mockResolvedValue({ ...demoUser, name: 'Мария Тестова' })
    const token = app.jwt.sign({ sub: 'u-1' })

    const res = await app.inject({
      method: 'PATCH',
      url: '/api/auth/me',
      headers: { authorization: `Bearer ${token}` },
      payload: { name: 'Мария Тестова' },
    })

    expect(res.statusCode).toBe(200)
    expect(res.json().name).toBe('Мария Тестова')
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'u-1' },
      data: { name: 'Мария Тестова' },
    })
  })
})

describe('Брони', () => {
  const token = () => app.jwt.sign({ sub: 'u-1' })
  const room = { id: 'r-1', code: '101', name: 'Лекционная аудитория', status: 'available' }
  const booking = {
    id: 'b-1',
    roomId: 'r-1',
    userId: 'u-1',
    startsAt: new Date('2030-05-20T10:00:00.000Z'),
    endsAt: new Date('2030-05-20T11:00:00.000Z'),
    room: { code: '101', name: 'Лекционная аудитория' },
    user: { name: 'Мария Петрова', email: 'demo@rooms.local' },
  }

  it('не отдаёт список без токена', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/bookings' })
    expect(res.statusCode).toBe(401)
  })

  it('возвращает список броней с автором', async () => {
    prisma.booking.findMany.mockResolvedValue([booking])
    prisma.booking.count.mockResolvedValue(1)

    const res = await app.inject({
      method: 'GET',
      url: '/api/bookings?page=1&pageSize=20',
      headers: { authorization: `Bearer ${token()}` },
    })

    expect(res.statusCode).toBe(200)
    expect(res.json()).toMatchObject({
      page: 1,
      pageSize: 20,
      total: 1,
      items: [
        {
          id: 'b-1',
          roomCode: '101',
          bookedBy: 'Мария Петрова',
          startsAt: '2030-05-20T10:00:00.000Z',
        },
      ],
    })
  })

  it('создаёт бронь от имени владельца токена', async () => {
    prisma.room.findUnique.mockResolvedValue(room)
    prisma.booking.findFirst.mockResolvedValue(null)
    prisma.booking.create.mockResolvedValue({
      ...booking,
      startsAt: new Date('2030-05-20T12:00:00.000Z'),
      endsAt: new Date('2030-05-20T13:00:00.000Z'),
    })

    const res = await app.inject({
      method: 'POST',
      url: '/api/bookings',
      headers: { authorization: `Bearer ${token()}` },
      payload: {
        roomId: 'r-1',
        startsAt: '2030-05-20T12:00:00.000Z',
        endsAt: '2030-05-20T13:00:00.000Z',
      },
    })

    expect(res.statusCode).toBe(201)
    expect(res.json()).toMatchObject({ userId: 'u-1', bookedBy: 'Мария Петрова' })
    expect(prisma.booking.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ roomId: 'r-1', userId: 'u-1' }),
      }),
    )
  })

  it('отклоняет пересечение по времени', async () => {
    prisma.room.findUnique.mockResolvedValue(room)
    prisma.booking.findFirst.mockResolvedValue(booking)

    const res = await app.inject({
      method: 'POST',
      url: '/api/bookings',
      headers: { authorization: `Bearer ${token()}` },
      payload: {
        roomId: 'r-1',
        startsAt: '2030-05-20T10:30:00.000Z',
        endsAt: '2030-05-20T11:30:00.000Z',
      },
    })

    expect(res.statusCode).toBe(409)
    expect(res.json().detail).toContain('уже забронирована')
  })

  it('разрешает отменить только свою бронь', async () => {
    prisma.booking.findUnique.mockResolvedValue(booking)

    const res = await app.inject({
      method: 'DELETE',
      url: '/api/bookings/b-1',
      headers: { authorization: `Bearer ${token()}` },
    })
    expect(res.statusCode).toBe(204)
    expect(prisma.booking.delete).toHaveBeenCalledWith({ where: { id: 'b-1' } })

    prisma.booking.findUnique.mockResolvedValue({ ...booking, userId: 'u-2' })
    const foreign = await app.inject({
      method: 'DELETE',
      url: '/api/bookings/b-1',
      headers: { authorization: `Bearer ${token()}` },
    })
    expect(foreign.statusCode).toBe(403)
  })
})
