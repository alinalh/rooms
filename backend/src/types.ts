import type { FastifyError, FastifySchemaValidationError } from 'fastify'
import type { SchemaErrorDataVar } from 'fastify/types/schema.js'
import { Type as T, type Static } from '@sinclair/typebox'

// Схемы вынесены отдельно — одни и те же объекты питают и валидацию, и генерацию OpenAPI.

/**
 * Обёртка над стандартной ошибкой Fastify для случаев, когда схема запроса не проходит валидацию.
 * Мы расширяем Error, чтобы получить сообщение и stack trace, и одновременно реализуем FastifyError,
 * чтобы Fastify понимал код ошибки и корректно возвращал ответ клиенту.
 */
export class ValidationProblem extends Error implements FastifyError {
  public readonly name = 'ValidationError'
  public readonly code = 'FST_ERR_VALIDATION'
  public readonly statusCode = 400
  public readonly validation: FastifySchemaValidationError[]
  public readonly validationContext: SchemaErrorDataVar

  constructor(
    message: string,
    errs: FastifySchemaValidationError[],
    ctx: SchemaErrorDataVar,
    options?: ErrorOptions
  ) {
    super(message, options)
    this.validation = errs
    this.validationContext = ctx
  }
}

// Схема ответа RFC 9457 (Problem Details) — единый JSON-формат для сообщений об ошибках.
export const ProblemDetails = T.Object(
  {
    type: T.String({ description: 'URI с подробным описанием ошибки (по умолчанию about:blank)' }),
    title: T.String({ description: 'Короткое человекочитаемое резюме проблемы' }),
    status: T.Integer({ minimum: 100, maximum: 599, description: 'HTTP-статус, с которым был отправлен ответ' }),
    detail: T.Optional(T.String({ description: 'Дополнительные сведения о том, что пошло не так' })),
    instance: T.Optional(T.String({ description: 'URI запроса, в котором возникла проблема' })),
    errorsText: T.Optional(T.String({ description: 'Сводное описание всех ошибок, собранных валидацией Fastify' })),
  },
  { additionalProperties: true }
)
export type ProblemDetails = Static<typeof ProblemDetails>

// Схема и тип пользователя, которые используются и в валидаторах, и в ответах API.
export const User = T.Object({
  id: T.String({ description: 'Уникальный идентификатор пользователя' }),
  email: T.String({ format: 'email', description: 'Адрес электронной почты' }),
})
export type User = Static<typeof User>

export const Health = T.Object({
  ok: T.Boolean({ description: 'Флаг готовности сервиса' }),
})
export type Health = Static<typeof Health>
export const RoomStatus = T.Union(
  [T.Literal('available'), T.Literal('booked'), T.Literal('maintenance')],
  { description: 'Статус аудитории' }
)

export const Room = T.Object({
  id: T.String({ description: 'Уникальный идентификатор аудитории' }),
  code: T.String({ description: 'Номер аудитории' }),
  name: T.String({ description: 'Название' }),
  capacity: T.Integer({ minimum: 1, description: 'Вместимость' }),
  equipment: T.Array(T.String(), { description: 'Оборудование' }),
  status: RoomStatus,
})
export type Room = Static<typeof Room>

export const RoomsPage = T.Object({
  items: T.Array(Room),
  page: T.Integer({ minimum: 1 }),
  pageSize: T.Integer({ minimum: 1 }),
  total: T.Integer({ minimum: 0 }),
})
export type RoomsPage = Static<typeof RoomsPage>

// ---------------------------------------------------------------------------
// Авторизация
// ---------------------------------------------------------------------------

const EMAIL_PATTERN = '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$'

/** Пользователь в ответах auth-эндпоинтов. passwordHash сюда не попадает. */
export const AuthUser = T.Object({
  id: T.String(),
  name: T.String(),
  email: T.String({ format: 'email' }),
  avatarUrl: T.Optional(T.String()),
})
export type AuthUser = Static<typeof AuthUser>

export const AuthResponse = T.Object({
  token: T.String(),
  user: AuthUser,
})
export type AuthResponse = Static<typeof AuthResponse>

export const RegisterBody = T.Object({
  name: T.String({ minLength: 2, maxLength: 100 }),
  email: T.String({ pattern: EMAIL_PATTERN, maxLength: 320 }),
  password: T.String({ minLength: 8, maxLength: 200 }),
})
export type RegisterBody = Static<typeof RegisterBody>

export const LoginBody = T.Object({
  email: T.String({ pattern: EMAIL_PATTERN, maxLength: 320 }),
  password: T.String({ minLength: 1, maxLength: 200 }),
})
export type LoginBody = Static<typeof LoginBody>

export const ProfileBody = T.Object({
  name: T.Optional(T.String({ minLength: 2, maxLength: 100 })),
  email: T.Optional(T.String({ pattern: EMAIL_PATTERN, maxLength: 320 })),
  avatarUrl: T.Optional(T.String({ maxLength: 500 })),
})
export type ProfileBody = Static<typeof ProfileBody>

// ---------------------------------------------------------------------------
// Брони
// ---------------------------------------------------------------------------

export const Booking = T.Object({
  id: T.String(),
  roomId: T.String(),
  roomCode: T.String(),
  roomName: T.String(),
  userId: T.String(),
  bookedBy: T.String(),
  startsAt: T.String(),
  endsAt: T.String(),
})
export type Booking = Static<typeof Booking>

export const BookingsPage = T.Object({
  items: T.Array(Booking),
  page: T.Integer({ minimum: 1 }),
  pageSize: T.Integer({ minimum: 1 }),
  total: T.Integer({ minimum: 0 }),
})
export type BookingsPage = Static<typeof BookingsPage>

export const CreateBookingBody = T.Object({
  roomId: T.String({ minLength: 1 }),
  startsAt: T.String({ format: 'date-time' }),
  endsAt: T.String({ format: 'date-time' }),
})
export type CreateBookingBody = Static<typeof CreateBookingBody>

export const BookingsQuery = T.Object({
  page: T.Integer({ minimum: 1, default: 1 }),
  pageSize: T.Integer({ minimum: 1, maximum: 100, default: 20 }),
  roomId: T.Optional(T.String()),
})
export type BookingsQuery = Static<typeof BookingsQuery>