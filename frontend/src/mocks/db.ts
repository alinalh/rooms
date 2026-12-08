import type { BookingDto } from "@/api/bookingsApi";

// Небольшая «база» в памяти для MSW: моки создают и удаляют брони по-настоящему
const initialBookings: BookingDto[] = [
  {
    id: "b-1", roomId: "102", roomCode: "102", roomName: "Компьютерный класс",
    bookedBy: "Иван Петров", startsAt: "2030-01-10T09:00:00.000Z", endsAt: "2030-01-10T11:00:00.000Z",
  },
];

let bookings: BookingDto[] = [...initialBookings];

export const getBookings = () => bookings;
export const addBooking = (b: BookingDto) => { bookings = [...bookings, b]; };
export const removeBooking = (id: string): boolean => {
  const before = bookings.length;
  bookings = bookings.filter((b) => b.id !== id);
  return bookings.length < before;
};
/** Возвращает данные к исходным. Вызывается после каждого теста. */
export const resetMockDb = () => { bookings = [...initialBookings]; };