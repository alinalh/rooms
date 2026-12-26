import { expect, test } from '@playwright/test'
import { signInAsDemo } from './helpers'

test.describe('Каталог аудиторий', () => {
  test.beforeEach(async ({ page }) => {
    await signInAsDemo(page)
    await page.goto('/catalog')
  })

  test('показывает аудитории из моков', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Каталог аудиторий' })).toBeVisible()

    const table = page.getByRole('table', { name: 'Каталог аудиторий' })
    await expect(table.getByRole('row')).toHaveCount(5) // шапка + 4 аудитории
    await expect(page.getByRole('cell', { name: 'Конференц-зал' })).toBeVisible()
  })

  test('ищет по названию', async ({ page }) => {
    await page.getByLabel('Поиск').fill('Компьютерный')

    const table = page.getByRole('table', { name: 'Каталог аудиторий' })
    await expect(table.getByRole('row')).toHaveCount(2)
    await expect(page.getByRole('cell', { name: 'Компьютерный класс' })).toBeVisible()
  })

  test('фильтрует по статусу', async ({ page }) => {
    await page.getByRole('combobox', { name: 'Статус' }).click()
    await page.getByRole('option', { name: 'На обслуживании' }).click()

    const table = page.getByRole('table', { name: 'Каталог аудиторий' })
    await expect(table.getByRole('row')).toHaveCount(2)
    await expect(page.getByRole('cell', { name: 'Семинарская' })).toBeVisible()
  })

  test('не даёт бронировать аудиторию на обслуживании', async ({ page }) => {
    const row = page.getByRole('row', { name: /Семинарская/ })
    await expect(row.getByRole('button', { name: 'Забронировать аудиторию 202' })).toBeDisabled()
  })

  test('показывает пустое состояние, если ничего не нашлось', async ({ page }) => {
    await page.getByLabel('Поиск').fill('нет такой аудитории')

    await expect(page.getByText('Ничего не нашлось')).toBeVisible()
    await page.getByRole('button', { name: 'Сбросить фильтры' }).first().click()
    await expect(page.getByRole('table', { name: 'Каталог аудиторий' })).toBeVisible()
  })
})
