export interface FieldErrors {
  email?: string
  password?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateLogin(input: { email: string; password: string }): FieldErrors {
  const errors: FieldErrors = {}
  const email = input.email.trim()

  if (!email) errors.email = 'Введите email'
  else if (!EMAIL_RE.test(email)) errors.email = 'Похоже, в email опечатка'

  if (!input.password) errors.password = 'Введите пароль'

  return errors
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.values(errors).some(Boolean)
}
