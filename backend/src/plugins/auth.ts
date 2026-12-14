import type { FastifyReply, FastifyRequest } from 'fastify'
import fp from 'fastify-plugin'
import jwt from '@fastify/jwt'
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
    const secret =
      process.env.JWT_SECRET ??
      (process.env.NODE_ENV === 'production' ? undefined : 'dev-only-secret-change-me')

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
