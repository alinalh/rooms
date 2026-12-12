import type { AuthUser } from '@/api/authApi'

export interface MockUser extends AuthUser {
  password: string
}

const initialUsers: MockUser[] = [
  {
    id: 'u-demo',
    name: 'Мария Петрова',
    email: 'demo@rooms.local',
    password: 'demo1234',
  },
  {
    id: 'u-2',
    name: 'Иван Петров',
    email: 'ivan@rooms.local',
    password: 'ivan1234',
  },
]

const STORAGE_KEY = 'rb:mock-users'

function cloneInitial(): MockUser[] {
  return initialUsers.map((user) => ({ ...user }))
}

/** Моки живут в localStorage, чтобы регистрация и профиль пережили перезагрузку. */
function loadUsers(): MockUser[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return cloneInitial()

    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return cloneInitial()

    const valid = parsed.filter((item): item is MockUser => {
      if (!item || typeof item !== 'object') return false
      const candidate = item as Partial<MockUser>
      return (
        typeof candidate.id === 'string' &&
        typeof candidate.name === 'string' &&
        typeof candidate.email === 'string' &&
        typeof candidate.password === 'string'
      )
    })

    return valid.length > 0 ? valid : cloneInitial()
  } catch {
    return cloneInitial()
  }
}

let users = loadUsers()

function persist(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users))
  } catch {
    // см. комментарий в loadUsers
  }
}

export function findUserById(id: string): MockUser | undefined {
  return users.find((user) => user.id === id)
}

export function findUserByEmail(email: string): MockUser | undefined {
  const normalized = email.trim().toLowerCase()
  return users.find((user) => user.email.toLowerCase() === normalized)
}

export function createUser(input: { name: string; email: string; password: string }): MockUser {
  const user: MockUser = {
    id: `u-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    password: input.password,
  }
  users = [...users, user]
  persist()
  return user
}

export function updateUser(
  id: string,
  patch: { name?: string; email?: string; avatarUrl?: string },
): MockUser | undefined {
  const current = findUserById(id)
  if (!current) return undefined

  const next: MockUser = {
    ...current,
    ...(patch.name !== undefined ? { name: patch.name } : {}),
    ...(patch.email !== undefined ? { email: patch.email.toLowerCase() } : {}),
    ...(patch.avatarUrl !== undefined ? { avatarUrl: patch.avatarUrl || undefined } : {}),
  }

  users = users.map((user) => (user.id === id ? next : user))
  persist()
  return next
}

/** Не отдаём пароль наружу — в ответах API его быть не должно. */
export function toAuthUser(user: MockUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
  }
}

/** Сбрасывает пользователей к исходным — используется в тестах. */
export function resetUsers(): void {
  users = cloneInitial()
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // storage может быть недоступен
  }
}
