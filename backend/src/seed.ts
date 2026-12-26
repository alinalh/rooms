import { PrismaClient } from './generated/prisma/client.js'
import { seedDemoData } from './lib/seedDemoData.js'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function main() {
  const prisma = new PrismaClient()

  try {
    // На Render база может подниматься чуть дольше контейнера — пробуем несколько раз
    for (let attempt = 1; attempt <= 10; attempt += 1) {
      try {
        await seedDemoData(prisma)
        return
      } catch (error) {
        if (attempt === 10) throw error
        console.error(`Seed failed (attempt ${attempt}), retrying...`)
        await sleep(3000)
      }
    }
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
