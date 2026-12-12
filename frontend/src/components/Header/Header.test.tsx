import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ThemeModeProvider } from '@/theme'
import { AuthProvider } from '@/context/auth'
import { SESSION_KEY } from '@/auth/session'
import { Header } from './Header'

function renderHeader(path = '/catalog') {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      token: 'mock.u-demo.test',
      user: { id: 'u-demo', name: 'Мария Петрова', email: 'demo@rooms.local' },
    }),
  )

  return render(
    <ThemeModeProvider>
      <MemoryRouter initialEntries={[path]}>
        <AuthProvider>
          <Header />
        </AuthProvider>
      </MemoryRouter>
    </ThemeModeProvider>,
  )
}

describe('Header', () => {
  it('подсвечивает активный раздел через aria-current', async () => {
    renderHeader('/catalog')

    const nav = await screen.findByRole('navigation', { name: 'Основная навигация' })
    expect(within(nav).getByRole('link', { name: 'Каталог' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(nav).getByRole('link', { name: 'Брони' })).not.toHaveAttribute('aria-current')
  })

  it('показывает инициалы вошедшего пользователя', async () => {
    renderHeader()

    expect(await screen.findByLabelText('Меню пользователя')).toHaveTextContent('МП')
  })

  it('переключает светлую и тёмную темы', async () => {
    const user = userEvent.setup()
    renderHeader()

    await user.click(screen.getByRole('button', { name: 'Включить тёмную тему' }))

    expect(screen.getByRole('button', { name: 'Включить светлую тему' })).toBeInTheDocument()
  })
})
