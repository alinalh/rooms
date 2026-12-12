import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { server } from '@/mocks/node'
import { resetMockDb } from '@/mocks/db'
import { resetUsers } from '@/mocks/users'

beforeAll(() => {
  // Запросы без обработчика роняют тест, а не уходят молча в сеть
  server.listen({ onUnhandledFrame: 'error' })

  // jsdom не реализует matchMedia, а MUI спрашивает его для адаптивных компонентов
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })

  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.defineProperty(window, 'ResizeObserver', {
    writable: true,
    value: ResizeObserverStub,
  })

  Object.defineProperty(window.HTMLElement.prototype, 'scrollIntoView', {
    writable: true,
    value: vi.fn(),
  })
})

afterEach(() => {
  cleanup() // размонтируем всё, что отрисовал тест
  server.resetHandlers() // убираем обработчики, добавленные через server.use()
  localStorage.clear()
  resetMockDb()
  resetUsers()
})

afterAll(() => server.close())
