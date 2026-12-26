import { expect, test } from '@playwright/test'
import { signInAsDemo } from './helpers'

test.describe('Брони', () => {
  test('отменяет свою бронь', async ({ page }) => {
    await signInAsDemo(page)
    await page.goto('/bookings')

    const cancelButtons = page.getByRole('button', { name: 'Отменить' })
    await expect(cancelButtons).toHaveCount(2)

    await cancelButtons.first().click()
    await page.getByRole('button', { name: 'Да, отменить' }).click()

    await expect(cancelButtons).toHaveCount(1)
  })

  test('не показывает кнопку отмены для чужой брони', async ({ page }) => {
    await signInAsDemo(page)
    await page.goto('/bookings')

    await expect(page.getByRole('cell', { name: 'Иван Петров' }).first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Отменить' })).toHaveCount(2)
  })
})
