import { copyFile } from 'node:fs/promises'
import path from 'node:path'

// GitHub Pages не умеет отдавать index.html для произвольных путей.
// Копия index.html в 404.html — стандартный приём: Pages отдаст её,
// а BrowserRouter уже разберёт адрес сам.
const dist = path.resolve('dist')
const indexFile = path.join(dist, 'index.html')
const fallbackFile = path.join(dist, '404.html')

try {
  await copyFile(indexFile, fallbackFile)
  console.log('SPA fallback: dist/404.html создан')
} catch (error) {
  console.error('Не удалось создать dist/404.html:', error)
  process.exitCode = 1
}
