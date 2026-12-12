import type { AuthUser } from '@/api/authApi'
/** Ключ, под которым лежит сессия в localStorage. */
export const SESSION_KEY = 'rb:session'

export interface StoredSession {
  token: string
  user: AuthUser
}

/**
 * Читает сессию из localStorage и проверяет форму данных.
 * Испорченное значение не должно ронять приложение: считаем, что сессии нет.
 */
export function readSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw) as Partial<StoredSession> | null
    const user = parsed?.user as Partial<AuthUser> | undefined
    if (
      !parsed ||
      typeof parsed.token !== 'string' ||
      !user ||
      typeof user.id !== 'string' ||
      typeof user.name !== 'string' ||
      typeof user.email !== 'string'
    ) {
      return null
    }

    return {
      token: parsed.token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        ...(typeof user.avatarUrl === 'string' && user.avatarUrl
          ? { avatarUrl: user.avatarUrl }
          : {}),
      },
    }
  } catch {
    return null
  }
}

export function writeSession(session: StoredSession): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    // В приватном режиме браузер может запретить запись — сессия проживёт до перезагрузки
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    // см. комментарий в writeSession
  }
}

/** Токен нужен HTTP-клиенту, чтобы подставлять заголовок Authorization. */
export function getStoredToken(): string | null {
  return readSession()?.token ?? null
}
