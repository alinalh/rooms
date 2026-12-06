import { PrismaClient } from '../src/generated/prisma/client.js'

const prisma = new PrismaClient()

const rooms = [
  { code: '101', name: 'Лекционная аудитория', capacity: 120, equipment: ['projector', 'wifi'], status: 'available' },
  { code: '102', name: 'Компьютерный класс', capacity: 30, equipment: ['computers', 'projector', 'board', 'wifi'], status: 'booked' },
  { code: '201', name: 'Конференц-зал', capacity: 50, equipment: ['projector', 'microphone', 'wifi'], status: 'available' },
  { code: '202', name: 'Семинарская', capacity: 25, equipment: ['board', 'wifi'], status: 'maintenance' },
] as const

for (const r of rooms) {
  await prisma.room.upsert({
    where: { code: r.code },
    update: { ...r, equipment: [...r.equipment] },
    create: { ...r, equipment: [...r.equipment] },
  })
}
await prisma.$disconnect()