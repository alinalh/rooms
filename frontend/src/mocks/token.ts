/**
 * В учебных моках токен — просто строка «mock.<id пользователя>.<случайный хвост>».
 * Настоящий JWT появится, когда доделаем бэкенд.
 */
export function createToken(userId: string): string {
  return `mock.${userId}.${Date.now().toString(36)}`
}

export function userIdFromToken(authorization: string | null): string | null {
  if (!authorization?.startsWith('Bearer ')) return null
  const [prefix, userId] = authorization.slice(7).split('.')
  return prefix === 'mock' && userId ? userId : null
}
