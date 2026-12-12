import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  fetchMe,
  login as loginRequest,
  register as registerRequest,
  updateMe,
  type AuthUser,
  type LoginInput,
  type ProfileInput,
  type RegisterInput,
} from '@/api/authApi'
import {
  clearSession,
  readSession,
  writeSession,
  type StoredSession,
} from '@/auth/session'

export interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  login(input: LoginInput): Promise<void>
  register(input: RegisterInput): Promise<void>
  logout(): void
  /** Обновляет профиль на сервере (моках) и в текущей сессии. */
  updateProfile(input: ProfileInput): Promise<void>
  /** Локальное обновление без запроса — временно нужно старой странице настроек. */
  update(patch: Partial<AuthUser>): void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  // Сессию читаем синхронно, чтобы шапка не мигала «гостем» при перезагрузке
  const [session, setSession] = useState<StoredSession | null>(readSession)

  const hasSession = session !== null

  // Проверяем сохранённый токен: если он протух, пользователь увидит экран входа
  useEffect(() => {
    if (!hasSession) return

    let cancelled = false
    fetchMe()
      .then((user) => {
        if (!cancelled) setSession((prev) => (prev ? { ...prev, user } : prev))
      })
      .catch(() => {
        if (!cancelled) setSession(null)
      })

    return () => {
      cancelled = true
    }
  }, [hasSession])

  useEffect(() => {
    if (session) writeSession(session)
    else clearSession()
  }, [session])

  const login = useCallback(async (input: LoginInput) => {
    const response = await loginRequest(input)
    setSession(response)
  }, [])

  const register = useCallback(async (input: RegisterInput) => {
    const response = await registerRequest(input)
    setSession(response)
  }, [])

  const logout = useCallback(() => setSession(null), [])

  const updateProfile = useCallback(async (input: ProfileInput) => {
    const user = await updateMe(input)
    setSession((prev) => (prev ? { ...prev, user } : prev))
  }, [])

  const update = useCallback((patch: Partial<AuthUser>) => {
    setSession((prev) => (prev ? { ...prev, user: { ...prev.user, ...patch } } : prev))
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      isAuthenticated: session !== null,
      login,
      register,
      logout,
      updateProfile,
      update,
    }),
    [session, login, register, logout, updateProfile, update],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}
