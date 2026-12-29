import { expect, test } from '@playwright/test'
import { signInAsDemo } from './helpers'

test.describe('Авторизация', () => {
  test('вход по демо-данным', async ({ page }) => {
    await page.goto('/login')

    await page.getByRole('button', { name: 'Подставить демо-данные' }).click()
    await page.getByRole('button', { name: 'Войти' }).click()

    await expect(page).toHaveURL(/\/catalog$/)
    await expect(page.getByRole('heading', { name: 'Каталог аудиторий' })).toBeVisible()
    await expect(page.getByLabel('Меню пользователя')).toContainText('МП')
  })

  test('показывает ошибку при неверном пароле', async ({ page }) => {
    await page.goto('/login')

    await page.getByLabel('Email').fill('demo@rooms.local')
    await page.getByLabel('Пароль', { exact: true }).fill('wrong-password')
    await page.getByRole('button', { name: 'Войти' }).click()

    await expect(page.getByText('Неверный email или пароль')).toBeVisible()
    await expect(page).toHaveURL(/\/login$/)
  })

  test('регистрация отключена', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('link', { name: 'Зарегистрироваться' })).toHaveCount(0)

    await page.goto('/register')
    await expect(page.getByRole('heading', { name: 'Страница не найдена' })).toBeVisible()
  })

  test('возвращает на защищённую страницу после входа', async ({ page }) => {
    await page.goto('/bookings')
    await expect(page).toHaveURL(/\/login$/)

    await page.getByRole('button', { name: 'Подставить демо-данные' }).click()
    await page.getByRole('button', { name: 'Войти' }).click()

    await expect(page).toHaveURL(/\/bookings$/)
    await expect(page.getByRole('heading', { name: 'Новая бронь' })).toBeVisible()
  })

  test('выходит из аккаунта', async ({ page }) => {
    await signInAsDemo(page)
    await page.goto('/catalog')

    await page.getByLabel('Меню пользователя').click()
    await page.getByRole('menuitem', { name: 'Выйти' }).click()

    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { name: 'Вход в систему' })).toBeVisible()
  })
})
