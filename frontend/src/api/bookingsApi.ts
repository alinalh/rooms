import { http } from "./http";

export interface BookingDto {
  id: string;
  roomId: string;
  roomCode: string;
  roomName: string;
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
  bookedBy: string;
  startsAt: string;
  endsAt: string;
}

export async function fetchBookings(params: { page?: number; roomId?: string } = {}): Promise<BookingsResponseDto> {
  const { data } = await http.get<BookingsResponseDto>("/bookings", {
    params: { page: params.page ?? 1, ...(params.roomId ? { roomId: params.roomId } : {}) },
  });
  return data;
}

export async function createBooking(payload: CreateBookingDto): Promise<BookingDto> {
  const { data } = await http.post<BookingDto>("/bookings", payload);
  return data;
}

export async function cancelBooking(id: string): Promise<void> {
  await http.delete(`/bookings/${encodeURIComponent(id)}`);
}