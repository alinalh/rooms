import { http } from "./http";

export interface BookingDto {
  id: string;
  roomId: string;
  roomCode: string;
  roomName: string;
  /** Кто создал бронь. Нужен, чтобы показать «мои брони» и разрешить отмену. */
  userId: string;
  bookedBy: string;
  /** Начало брони, UTC, ISO 8601 */
  startsAt: string;
  /** Окончание брони, UTC, ISO 8601 */
  endsAt: string;
}

export interface BookingsResponseDto {
  items: BookingDto[];
  page: number;
  pageSize: number;
  total: number;
}

export interface CreateBookingDto {
  roomId: string;
  startsAt: string;
  endsAt: string;
  /** Устарело: сервер сам определяет автора по токену. Поле удаляется на шаге бронирования. */
  bookedBy?: string;
}

export async function fetchBookings(
  params: { page?: number; pageSize?: number; roomId?: string } = {},
): Promise<BookingsResponseDto> {
  const { data } = await http.get<BookingsResponseDto>("/bookings", {
    params: {
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 20,
      ...(params.roomId ? { roomId: params.roomId } : {}),
    },
  });
  return data;
}

/** Загружает все брони постранично — удобно для клиентских фильтров. */
export async function fetchAllBookings(): Promise<BookingDto[]> {
  const first = await fetchBookings({ page: 1, pageSize: 100 });
  const items = [...first.items];
  for (let page = 2; items.length < first.total; page++) {
    const next = await fetchBookings({ page, pageSize: 100 });
    if (next.items.length === 0) break;
    items.push(...next.items);
  }
  return items;
}

export async function createBooking(payload: CreateBookingDto): Promise<BookingDto> {
  const { data } = await http.post<BookingDto>("/bookings", payload);
  return data;
}

export async function cancelBooking(id: string): Promise<void> {
  await http.delete(`/bookings/${encodeURIComponent(id)}`);
}
