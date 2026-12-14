import type { FastifyInstance } from 'fastify'
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import {
  AuthResponse,
  AuthUser,
  LoginBody,
  ProblemDetails,
  ProfileBody,
  RegisterBody,
  type AuthUser as AuthUserDto,
} from '../types.js'
import { hashPassword, verifyPassword } from '../lib/password.js'
import { HttpError } from '../lib/httpError.js'

interface UserRow {
  id: string
  name: string | null
  email: string
  avatarUrl: string | null
}

function toAuthUser(user: UserRow): AuthUserDto {
  return {
    id: user.id,
    name: user.name ?? user.email,
    email: user.email,
    ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
  }
}

const problemResponse = {
  description: 'Ошибка в формате Problem Details',
  content: { 'application/problem+json': { schema: ProblemDetails } },
}

export async function authRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<TypeBoxTypeProvider>()

  server.post(
    '/api/auth/register',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Регистрация пользователя',
        body: RegisterBody,
        response: {
          201: {
            description: 'Пользователь создан',
            content: { 'application/json': { schema: AuthResponse } },
          },
          400: problemResponse,
          409: problemResponse,
          429: problemResponse,
        },
      },
    },
    async (request, reply) => {
      const name = request.body.name.trim()
      const email = request.body.email.trim().toLowerCase()

      if (name.length < 2) {
        throw new HttpError(400, 'Имя должно быть не короче 2 символов')
      }

      const existing = await server.prisma.user.findUnique({ where: { email } })
      if (existing) {
        throw new HttpError(409, 'Пользователь с таким email уже зарегистрирован')
      }

      const passwordHash = await hashPassword(request.body.password)
      const user = await server.prisma.user.create({
        data: { name, email, passwordHash },
      })

      const token = server.jwt.sign({ sub: user.id })
      return reply.code(201).send({ token, user: toAuthUser(user) })
    },
  )

  server.post(
    '/api/auth/login',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Вход по email и паролю',
        body: LoginBody,
        response: {
          200: {
            description: 'Токен и пользователь',
            content: { 'application/json': { schema: AuthResponse } },
          },
          400: problemResponse,
          401: problemResponse,
          429: problemResponse,
        },
      },
    },
    async (request) => {
      const email = request.body.email.trim().toLowerCase()
      const user = await server.prisma.user.findUnique({ where: { email } })

      // Не раскрываем, существует ли такой email: текст ошибки одинаковый
      if (!user || !user.passwordHash) {
        throw new HttpError(401, 'Неверный email или пароль')
      }

      const passwordOk = await verifyPassword(request.body.password, user.passwordHash)
      if (!passwordOk) {
        throw new HttpError(401, 'Неверный email или пароль')
      }

      const token = server.jwt.sign({ sub: user.id })
      return { token, user: toAuthUser(user) }
    },
  )

  server.get(
    '/api/auth/me',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Текущий пользователь',
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            description: 'Пользователь',
            content: { 'application/json': { schema: AuthUser } },
          },
          401: problemResponse,
          429: problemResponse,
        },
      },
      preHandler: app.authenticate,
    },
    async (request) => {
      const user = await server.prisma.user.findUnique({ where: { id: request.user.sub } })
      if (!user) throw new HttpError(401, 'Требуется вход')
      return toAuthUser(user)
    },
  )

  server.patch(
    '/api/auth/me',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Обновление профиля',
        security: [{ bearerAuth: [] }],
        body: ProfileBody,
        response: {
          200: {
            description: 'Обновлённый пользователь',
            content: { 'application/json': { schema: AuthUser } },
          },
          400: problemResponse,
          401: problemResponse,
          409: problemResponse,
          429: problemResponse,
        },
      },
      preHandler: app.authenticate,
    },
    async (request) => {
      const current = await server.prisma.user.findUnique({
        where: { id: request.user.sub },
      })
      if (!current) throw new HttpError(401, 'Требуется вход')

      const data: { name?: string; email?: string; avatarUrl?: string | null } = {}

      if (request.body.name !== undefined) {
        const name = request.body.name.trim()
        if (name.length < 2) throw new HttpError(400, 'Имя должно быть не короче 2 символов')
        data.name = name
      }

      if (request.body.email !== undefined) {
        const email = request.body.email.trim().toLowerCase()
        if (email !== current.email) {
          const taken = await server.prisma.user.findUnique({ where: { email } })
          if (taken) throw new HttpError(409, 'Этот email уже занят')
        }
        data.email = email
      }

      if (request.body.avatarUrl !== undefined) {
        const avatarUrl = request.body.avatarUrl.trim()
        data.avatarUrl = avatarUrl === '' ? null : avatarUrl
      }

      if (Object.keys(data).length === 0) return toAuthUser(current)

      const updated = await server.prisma.user.update({
        where: { id: current.id },
        data,
      })
      return toAuthUser(updated)
    },
  )
}
