export interface FieldErrors {
  name?: string
  email?: string
  password?: string
  confirm?: string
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

export function validateRegister(input: {
  name: string
  email: string
  password: string
  confirm: string
}): FieldErrors {
  const errors = validateLogin({ email: input.email, password: input.password })

  if (input.name.trim().length < 2) {
    errors.name = 'Имя должно быть не короче 2 символов'
  }

  if (input.password && input.password.length < 8) {
    errors.password = 'Пароль должен быть не короче 8 символов'
  }

  if (input.confirm !== input.password) {
    errors.confirm = 'Пароли не совпадают'
  }

  return errors
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.values(errors).some(Boolean)
}
