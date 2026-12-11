import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from '@/context/auth'
import { ThemeModeProvider } from '@/theme'

async function enableMocking() {
  if (import.meta.env.VITE_USE_MOCKS !== 'true') return
  const { worker } = await import('./mocks/browser')
  await worker.start({
    // Неизвестные запросы выпускаем в сеть (например, статику Vite)
    onUnhandledFrame: 'bypass',
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
  })
}

enableMocking()
  .catch((error) => {
    // Если моки не поднялись, приложение всё равно должно открыться
    console.error('Не удалось запустить MSW:', error)
  })
  .finally(() => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <ThemeModeProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ThemeModeProvider>
      </StrictMode>,
    )
  })
