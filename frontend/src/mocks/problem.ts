import { HttpResponse } from 'msw'
/**
 * Ошибка в формате RFC 9457 (Problem Details) — таком же, как у настоящего бэкенда.
 * Благодаря этому фронтенд одинаково разбирает ошибки моков и реального API.
 */
export function problem(status: number, title: string, detail: string) {
  return HttpResponse.json(
    { type: 'about:blank', title, status, detail },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  )
}
