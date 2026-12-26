import { PrismaClient } from '../src/generated/prisma/client.js'
import { seedDemoData } from '../src/lib/seedDemoData.js'

const prisma = new PrismaClient()

try {
  await seedDemoData(prisma)
} finally {
  await prisma.$disconnect()
}
