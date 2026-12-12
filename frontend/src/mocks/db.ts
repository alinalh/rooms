import type { BookingDto } from '@/api/bookingsApi'

// «База» броней в памяти. Данные переживают перезагрузку благодаря localStorage,
// чтобы демо не сбрасывалось после каждого F5.
const STORAGE_KEY = 'rb:mock-bookings'

function at(daysFromNow: number, hour: number, minute = 0): string {
  const date = new Date()
  date.setDate(date.getDate() + daysFromNow)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

function createInitialBookings(): BookingDto[] {
  return [
    {
      id: 'b-1',
      roomId: '201',
      roomCode: '201',
      roomName: 'Конференц-зал',
      userId: 'u-demo',
      bookedBy: 'Мария Петрова',
      startsAt: at(1, 10),
      endsAt: at(1, 11, 30),
    },
    {
      id: 'b-2',
      roomId: '102',
      roomCode: '102',
      roomName: 'Компьютерный класс',
      userId: 'u-2',
      bookedBy: 'Иван Петров',
      startsAt: at(1, 14),
      endsAt: at(1, 16),
    },
    {
      id: 'b-3',
      roomId: '101',
      roomCode: '101',
      roomName: 'Лекционная аудитория',
      userId: 'u-demo',
      bookedBy: 'Мария Петрова',
      startsAt: at(3, 9),
      endsAt: at(3, 10, 30),
    },
    {
      id: 'b-4',
      roomId: '202',
      roomCode: '202',
      roomName: 'Семинарская',
      userId: 'u-2',
      bookedBy: 'Иван Петров',
      startsAt: at(-2, 15),
      endsAt: at(-2, 16),
    },
  ]
}

function isBooking(value: unknown): value is BookingDto {
  if (!value || typeof value !== 'object') return false
  const booking = value as Partial<BookingDto>
  return (
    typeof booking.id === 'string' &&
    typeof booking.roomId === 'string' &&
    typeof booking.userId === 'string' &&
    typeof booking.bookedBy === 'string' &&
    typeof booking.startsAt === 'string' &&
    typeof booking.endsAt === 'string'
  )
}

function loadBookings(): BookingDto[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialBookings()

    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return createInitialBookings()

    const valid = parsed.filter(isBooking)
    return valid.length > 0 ? valid : createInitialBookings()
  } catch {
    return createInitialBookings()
  }
}

let bookings: BookingDto[] = loadBookings()

function persist(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings))
  } catch {
    // storage может быть недоступен — данные останутся только в памяти
  }
}

export const getBookings = (): BookingDto[] => bookings

export function addBooking(booking: BookingDto): void {
  bookings = [...bookings, booking]
  persist()
}

export function removeBooking(id: string): boolean {
  const before = bookings.length
  bookings = bookings.filter((booking) => booking.id !== id)
  if (bookings.length === before) return false
  persist()
  return true
}

/** Возвращает данные к исходным. Вызывается после каждого теста. */
export function resetMockDb(): void {
  bookings = createInitialBookings()
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // storage может быть недоступен
  }
}
