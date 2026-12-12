import type { MockUser } from './users'
import { findUserById } from './users'
import { userIdFromToken } from './token'

/** Достаёт пользователя из заголовка Authorization (в моках токен — просто строка). */
export function userFromRequest(request: Request): MockUser | undefined {
  const userId = userIdFromToken(request.headers.get('Authorization'))
  return userId ? findUserById(userId) : undefined
}