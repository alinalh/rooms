import { test, expect } from '@playwright/test'

test('backend отвечает и видит базу данных', async ({ request }) => {
  const res = await request.get('/api/health')

  expect(res.status()).toBe(200)
  expect(await res.json()).toEqual({ ok: true })
})

test('список пользователей приходит из Postgres', async ({ request }) => {
  const res = await request.get('/api/users')

  expect(res.status()).toBe(200)
  expect(Array.isArray(await res.json())).toBe(true)
})

test('неизвестный маршрут API отвечает Problem Details', async ({ request }) => {
  const res = await request.get('/api/does-not-exist')

  expect(res.status()).toBe(404)
  expect(res.headers()['content-type']).toContain('application/problem+json')
})

test('NGINX отдаёт OpenAPI-спецификацию', async ({ request }) => {
  const res = await request.get('/openapi.json')

  expect(res.status()).toBe(200)
  expect((await res.json()).info.title).toBe('Rooms API')
})

test('фронтенд открывается через NGINX', async ({ page }) => {
  await page.goto('/')

  // Без моков приложение показывает экран входа — это ожидаемо для стенда
  await expect(page.getByText('Room Booking').first()).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Вход в систему' })).toBeVisible()
})
