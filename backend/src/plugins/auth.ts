import type { FastifyReply, FastifyRequest } from 'fastify'
import fp from 'fastify-plugin'
import jwt from '@fastify/jwt'
import { createHash } from 'node:crypto'
import { HttpError } from '../lib/httpError.js'

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { sub: string }
    user: { sub: string }
  }
}

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>
  }
}

export default fp(
  async (app) => {
    // JWT_SECRET лучше задать в окружении. Если его нет (например, на уже созданном
    // Render-сервисе), берём стабильный секрет, производный от DATABASE_URL: он не
    // хранится в репозитории и переживает перезапуски контейнера.
    const fallbackSecret = process.env.DATABASE_URL
      ? createHash('sha256').update(`jwt:${process.env.DATABASE_URL}`).digest('hex')
      : process.env.NODE_ENV === 'production'
        ? undefined
        : 'dev-only-secret-change-me'

    const secret = process.env.JWT_SECRET ?? fallbackSecret

    if (!secret) {
      throw new Error('JWT_SECRET is required in production')
    }

    await app.register(jwt, {
      secret,
      sign: { expiresIn: '7d' },
    })

    app.decorate('authenticate', async (request) => {
      try {
        await request.jwtVerify()
      } catch {
        throw new HttpError(401, 'Требуется вход')
      }
    })
  },
  { name: 'auth' },
)
