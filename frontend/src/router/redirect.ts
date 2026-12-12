export interface RedirectState {
  from?: {
    pathname: string
    search?: string
  }
}

// Куда вернуть пользователя после входа: на страницу, с которой его перебросило
export function redirectTarget(state: unknown, fallback = '/catalog'): string {
  const from = (state as RedirectState | null)?.from
  return from ? `${from.pathname}${from.search ?? ''}` : fallback
}
