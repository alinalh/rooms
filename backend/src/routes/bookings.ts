import type { FastifyInstance } from 'fastify'
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import { Type as T } from '@sinclair/typebox'
import {
  Booking,
  BookingsPage,
  BookingsQuery,
  CreateBookingBody,
  ProblemDetails,
  type Booking as BookingDto,
} from '../types.js'
import { HttpError } from '../lib/httpError.js'

const bookingInclude = {
  room: { select: { code: true, name: true } },
  user: { select: { name: true, email: true } },
} as const

interface BookingRow {
  id: string
  roomId: string
  userId: string
  startsAt: Date
  endsAt: Date
  room: { code: string; name: string }
  user: { name: string | null; email: string }
}

function toBooking(booking: BookingRow): BookingDto {
  return {
    id: booking.id,
    roomId: booking.roomId,
    roomCode: booking.room.code,
    roomName: booking.room.name,
    userId: booking.userId,
    bookedBy: booking.user.name ?? booking.user.email,
    startsAt: booking.startsAt.toISOString(),
    endsAt: booking.endsAt.toISOString(),
  }
}

const problemResponse = {
  description: 'Ошибка в формате Problem Details',
  content: { 'application/problem+json': { schema: ProblemDetails } },
}

export async function bookingRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<TypeBoxTypeProvider>()

  server.get(
    '/api/bookings',
    {
      schema: {
        tags: ['Bookings'],
        summary: 'Список броней с пагинацией',
        security: [{ bearerAuth: [] }],
        querystring: BookingsQuery,
        response: {
          200: {
            description: 'Страница броней',
            content: { 'application/json': { schema: BookingsPage } },
          },
          400: problemResponse,
          401: problemResponse,
          429: problemResponse,
        },
      },
      preHandler: app.authenticate,
    },
    async (request) => {
      const page = request.query.page ?? 1
      const pageSize = request.query.pageSize ?? 20
      const where = request.query.roomId ? { roomId: request.query.roomId } : {}

      const [items, total] = await Promise.all([
        server.prisma.booking.findMany({
          where,
          include: bookingInclude,
          orderBy: { startsAt: 'asc' },
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
        server.prisma.booking.count({ where }),
      ])

      return { items: items.map(toBooking), page, pageSize, total }
    },
  )

  server.post(
    '/api/bookings',
    {
      schema: {
        tags: ['Bookings'],
        summary: 'Создать бронь',
        security: [{ bearerAuth: [] }],
        body: CreateBookingBody,
        response: {
          201: {
            description: 'Бронь создана',
            content: { 'application/json': { schema: Booking } },
          },
          400: problemResponse,
          401: problemResponse,
          404: problemResponse,
          409: problemResponse,
          429: problemResponse,
        },
      },
      preHandler: app.authenticate,
    },
    async (request, reply) => {
      const startsAt = new Date(request.body.startsAt)
      const endsAt = new Date(request.body.endsAt)

      if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
        throw new HttpError(400, 'Некорректные дата или время')
      }
      if (endsAt.getTime() <= startsAt.getTime()) {
        throw new HttpError(400, 'Время окончания должно быть позже начала')
      }
      if (startsAt.getTime() < Date.now()) {
        throw new HttpError(400, 'Нельзя бронировать на прошедшее время')
      }

      const userId = request.user.sub

      const created = await server.prisma.$transaction(async (tx) => {
        const room = await tx.room.findUnique({ where: { id: request.body.roomId } })
        if (!room) throw new HttpError(404, 'Аудитория не найдена')
        if (room.status === 'maintenance') {
          throw new HttpError(409, 'Аудитория на обслуживании')
        }

        const clash = await tx.booking.findFirst({
          where: {
            roomId: request.body.roomId,
            startsAt: { lt: endsAt },
            endsAt: { gt: startsAt },
          },
        })
        if (clash) {
          throw new HttpError(409, 'Аудитория уже забронирована на это время')
        }

        return tx.booking.create({
          data: {
            roomId: request.body.roomId,
            userId,
            startsAt,
            endsAt,
          },
          include: bookingInclude,
        })
      })

      return reply.code(201).send(toBooking(created))
    },
  )

  server.delete(
    '/api/bookings/:id',
    {
      schema: {
        tags: ['Bookings'],
        summary: 'Отменить свою бронь',
        security: [{ bearerAuth: [] }],
        params: T.Object({ id: T.String({ minLength: 1 }) }),
        response: {
          204: { description: 'Бронь отменена' },
          401: problemResponse,
          403: problemResponse,
          404: problemResponse,
          429: problemResponse,
        },
      },
      preHandler: app.authenticate,
    },
    async (request, reply) => {
      const booking = await server.prisma.booking.findUnique({
        where: { id: request.params.id },
      })

      if (!booking) throw new HttpError(404, 'Бронь не найдена')
      if (booking.userId !== request.user.sub) {
        throw new HttpError(403, 'Можно отменять только свои брони')
      }

      await server.prisma.booking.delete({ where: { id: booking.id } })
      return reply.code(204).send()
    },
  )
}
