import type { PrismaClient } from '../generated/prisma/client.js'
import { hashPassword } from './password.js'

const rooms = [
  { code: '101', name: 'Лекционная аудитория', capacity: 120, equipment: ['projector', 'wifi'], status: 'available' },
  { code: '102', name: 'Компьютерный класс', capacity: 30, equipment: ['computers', 'projector', 'board', 'wifi'], status: 'booked' },
  { code: '201', name: 'Конференц-зал', capacity: 50, equipment: ['projector', 'microphone', 'wifi'], status: 'available' },
  { code: '202', name: 'Семинарская', capacity: 25, equipment: ['board', 'wifi'], status: 'maintenance' },
] as const

function at(daysFromNow: number, hour: number, minute = 0): Date {
  const date = new Date()
  date.setDate(date.getDate() + daysFromNow)
  date.setHours(hour, minute, 0, 0)
  return date
}

/** Идемпотентно создаёт демо-аудитории, пользователей и брони. */
export async function seedDemoData(prisma: PrismaClient): Promise<void> {
  for (const room of rooms) {
    await prisma.room.upsert({
      where: { code: room.code },
      update: { ...room, equipment: [...room.equipment] },
      create: { ...room, equipment: [...room.equipment] },
    })
  }

  const users = [
    { email: 'demo@rooms.local', name: 'Мария Петрова', password: 'demo1234' },
    { email: 'ivan@rooms.local', name: 'Иван Петров', password: 'ivan1234' },
  ]

  for (const user of users) {
    const passwordHash = await hashPassword(user.password)
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, passwordHash },
      create: { email: user.email, name: user.name, passwordHash },
    })
  }

  const bookings = [
    {
      id: 'seed-b1',
      email: 'demo@rooms.local',
      code: '201',
      startsAt: at(1, 10),
      endsAt: at(1, 11, 30),
    },
    {
      id: 'seed-b2',
      email: 'ivan@rooms.local',
      code: '102',
      startsAt: at(1, 14),
      endsAt: at(1, 16),
    },
    {
      id: 'seed-b3',
      email: 'demo@rooms.local',
      code: '101',
      startsAt: at(3, 9),
      endsAt: at(3, 10, 30),
    },
    {
      id: 'seed-b4',
      email: 'ivan@rooms.local',
      code: '202',
      startsAt: at(-2, 15),
      endsAt: at(-2, 16),
    },
  ]

  for (const booking of bookings) {
    await prisma.booking.upsert({
      where: { id: booking.id },
      update: { startsAt: booking.startsAt, endsAt: booking.endsAt },
      create: {
        id: booking.id,
        startsAt: booking.startsAt,
        endsAt: booking.endsAt,
        room: { connect: { code: booking.code } },
        user: { connect: { email: booking.email } },
      },
    })
  }
}
