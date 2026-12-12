import { http as msw, HttpResponse } from 'msw'
import {
  createUser,
  findUserByEmail,
  toAuthUser,
  updateUser,
} from './users'
import { userFromRequest } from './authGuard'
import { createToken } from './token'
import { problem } from './problem'

interface RegisterBody {
  name?: unknown
  email?: unknown
  password?: unknown
}

interface LoginBody {
  email?: unknown
  password?: unknown
}

interface ProfileBody {
  name?: unknown
  email?: unknown
  avatarUrl?: unknown
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function readBody<T>(request: Request): Promise<Partial<T> | null> {
  try {
    return (await request.json()) as Partial<T>
  } catch {
    return null
  }
}

export const authHandlers = [
  msw.post('/api/auth/register', async ({ request }) => {
    const body = await readBody<RegisterBody>(request)
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body?.password === 'string' ? body.password : ''

    if (name.length < 2) return problem(400, 'Bad Request', 'Имя должно быть не короче 2 символов')
    if (!EMAIL_RE.test(email)) return problem(400, 'Bad Request', 'Укажите корректный email')
    if (password.length < 8) return problem(400, 'Bad Request', 'Пароль должен быть не короче 8 символов')
    if (findUserByEmail(email)) {
      return problem(409, 'Conflict', 'Пользователь с таким email уже зарегистрирован')
    }

    const user = createUser({ name, email, password })
    return HttpResponse.json(
      { token: createToken(user.id), user: toAuthUser(user) },
      { status: 201 },
    )
  }),

  msw.post('/api/auth/login', async ({ request }) => {
    const body = await readBody<LoginBody>(request)
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body?.password === 'string' ? body.password : ''

    if (!email || !password) {
      return problem(400, 'Bad Request', 'Введите email и пароль')
    }

    const user = findUserByEmail(email)
    if (!user || user.password !== password) {
      return problem(401, 'Unauthorized', 'Неверный email или пароль')
    }

    return HttpResponse.json({ token: createToken(user.id), user: toAuthUser(user) })
  }),

  msw.get('/api/auth/me', ({ request }) => {
    const user = userFromRequest(request)
    if (!user) return problem(401, 'Unauthorized', 'Требуется вход')
    return HttpResponse.json(toAuthUser(user))
  }),

  msw.patch('/api/auth/me', async ({ request }) => {
    const user = userFromRequest(request)
    if (!user) return problem(401, 'Unauthorized', 'Требуется вход')

    const body = await readBody<ProfileBody>(request)
    if (!body) return problem(400, 'Bad Request', 'Некорректное тело запроса')

    const patch: { name?: string; email?: string; avatarUrl?: string } = {}

    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || body.name.trim().length < 2) {
        return problem(400, 'Bad Request', 'Имя должно быть не короче 2 символов')
      }
      patch.name = body.name.trim()
    }

    if (body.email !== undefined) {
      if (typeof body.email !== 'string' || !EMAIL_RE.test(body.email.trim())) {
        return problem(400, 'Bad Request', 'Укажите корректный email')
      }
      const email = body.email.trim().toLowerCase()
      const sameEmailUser = findUserByEmail(email)
      if (sameEmailUser && sameEmailUser.id !== user.id) {
        return problem(409, 'Conflict', 'Этот email уже занят')
      }
      patch.email = email
    }

    if (body.avatarUrl !== undefined) {
      if (typeof body.avatarUrl !== 'string') {
        return problem(400, 'Bad Request', 'Ссылка на аватар должна быть строкой')
      }
      patch.avatarUrl = body.avatarUrl.trim()
    }

    const updated = updateUser(user.id, patch)
    if (!updated) return problem(404, 'Not Found', 'Пользователь не найден')

    return HttpResponse.json(toAuthUser(updated))
  }),
]
