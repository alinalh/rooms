import { http as msw, HttpResponse } from 'msw'
import type { CreateBookingDto } from '@/api/bookingsApi'
import { addBooking, getBookings, removeBooking } from './db'
import { roomsPayload } from './data'
import { problem } from './problem'
import { userFromRequest } from './authGuard'
import { authHandlers } from './authHandlers'

const PAGE_SIZE = 20

export const handlers = [
  ...authHandlers,

  msw.get('/api/rooms', ({ request }) => {
    const url = new URL(request.url)
    const page = Math.max(1, Number(url.searchParams.get('page') ?? '1') || 1)
    return HttpResponse.json({ ...roomsPayload, page, pageSize: PAGE_SIZE })
  }),

  msw.get('/api/bookings', ({ request }) => {
    const user = userFromRequest(request)
    if (!user) return problem(401, 'Unauthorized', 'Требуется вход')

    const url = new URL(request.url)
    const page = Math.max(1, Number(url.searchParams.get('page') ?? '1') || 1)
    const requestedPageSize = Number(url.searchParams.get('pageSize') ?? String(PAGE_SIZE))
    const pageSize = Math.min(100, Math.max(1, requestedPageSize || PAGE_SIZE))
    const roomId = url.searchParams.get('roomId')

    const all = getBookings()
      .filter((booking) => !roomId || booking.roomId === roomId)
      .slice()
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))

    return HttpResponse.json({
      items: all.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      total: all.length,
    })
  }),

  msw.post('/api/bookings', async ({ request }) => {
    const user = userFromRequest(request)
    if (!user) return problem(401, 'Unauthorized', 'Требуется вход')

    const body = (await request.json().catch(() => null)) as Partial<CreateBookingDto> | null
    if (!body?.roomId || !body.startsAt || !body.endsAt) {
      return problem(400, 'Bad Request', 'Выберите аудиторию и время')
    }

    const room = roomsPayload.items.find((item) => item.id === body.roomId)
    if (!room) return problem(404, 'Not Found', 'Аудитория не найдена')
    if (room.status === 'maintenance') {
      return problem(409, 'Conflict', 'Аудитория на обслуживании')
    }

    const start = Date.parse(body.startsAt)
    const end = Date.parse(body.endsAt)
    if (Number.isNaN(start) || Number.isNaN(end)) {
      return problem(400, 'Bad Request', 'Некорректные дата или время')
    }
    if (end <= start) {
      return problem(400, 'Bad Request', 'Время окончания должно быть позже начала')
    }
    if (start < Date.now()) {
      return problem(400, 'Bad Request', 'Нельзя бронировать на прошедшее время')
    }

    const clash = getBookings().some(
      (booking) =>
        booking.roomId === body.roomId &&
        start < Date.parse(booking.endsAt) &&
        Date.parse(booking.startsAt) < end,
    )
    if (clash) {
      return problem(409, 'Conflict', 'Аудитория уже забронирована на это время')
    }

    const created = {
      id: `b-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      roomId: room.id,
      roomCode: room.code,
      roomName: room.name,
      userId: user.id,
      bookedBy: user.name,
      startsAt: new Date(start).toISOString(),
      endsAt: new Date(end).toISOString(),
    }

    addBooking(created)
    return HttpResponse.json(created, { status: 201 })
  }),

  msw.delete('/api/bookings/:id', ({ request, params }) => {
    const user = userFromRequest(request)
    if (!user) return problem(401, 'Unauthorized', 'Требуется вход')

    const id = String(params.id)
    const booking = getBookings().find((item) => item.id === id)
    if (!booking) return problem(404, 'Not Found', 'Бронь не найдена')
    if (booking.userId !== user.id) {
      return problem(403, 'Forbidden', 'Можно отменять только свои брони')
    }

    removeBooking(id)
    return new HttpResponse(null, { status: 204 })
  }),
]
