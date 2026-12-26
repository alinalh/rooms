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

  test('регистрирует нового пользователя', async ({ page }) => {
    const email = `student-${Date.now()}@rooms.local`

    await page.goto('/register')
    await page.getByLabel('Имя и фамилия').fill('Новый Студент')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Пароль', { exact: true }).fill('password123')
    await page.getByLabel('Повторите пароль').fill('password123')
    await page.getByRole('button', { name: 'Зарегистрироваться' }).click()

    await expect(page).toHaveURL(/\/catalog$/)
    await page.getByLabel('Меню пользователя').click()
    await expect(page.getByText('Новый Студент')).toBeVisible()
    await expect(page.getByText(email)).toBeVisible()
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
