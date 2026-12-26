import type { Page } from '@playwright/test'

/** Токен демо-пользователя понимают моки: mock.<id>.<хвост> */
export const DEMO_SESSION = {
  token: 'mock.u-demo.e2e',
  user: {
    id: 'u-demo',
    name: 'Мария Петрова',
    email: 'demo@rooms.local',
  },
}

/** Кладём сессию до загрузки приложения — так тесты не тратят время на форму входа. */
export async function signInAsDemo(page: Page) {
  await page.addInitScript((session) => {
    localStorage.setItem('rb:session', JSON.stringify(session))
  }, DEMO_SESSION)
}
