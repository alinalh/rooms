export class HttpError extends Error {
  readonly statusCode: number

  constructor(statusCode: number, detail: string) {
    super(detail)
    this.name = 'HttpError'
    this.statusCode = statusCode
  }
}

export function httpError(statusCode: number, detail: string): HttpError {
  return new HttpError(statusCode, detail)
}
