import axios from 'axios'
import { getStoredToken } from '@/auth/session'

const API_BASE = import.meta.env.VITE_API_URL ?? '/api'

export const http = axios.create({
  baseURL: API_BASE,
  // Render free «засыпает»: первый запрос после простоя может идти 30–60 секунд
  timeout: 90_000,
  headers: { 'Content-Type': 'application/json' },
})

// Каждый запрос автоматически получает токен текущей сессии
http.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (import.meta.env.DEV) {
      const status = axios.isAxiosError(error) ? error.response?.status : undefined
      console.debug('[http]', status ?? 'network', error?.config?.url)
    }
    return Promise.reject(error)
  },
)
