import { http as msw, HttpResponse } from "msw";
import type { BookingDto, CreateBookingDto } from "@/api/bookingsApi";
import { roomsPayload } from "./data";
import { addBooking, getBookings, removeBooking } from "./db";

const PAGE_SIZE = 20;

// Ошибка в том же формате Problem Details, что отдаёт настоящий сервер
const problem = (status: number, title: string, detail: string) =>
  HttpResponse.json(
    { type: "about:blank", title, status, detail },
    { status, headers: { "Content-Type": "application/problem+json" } }
  );

export const handlers = [
  msw.get("/api/rooms", ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get("page") ?? "1");
    return HttpResponse.json({ ...roomsPayload, page });
  }),

  msw.get("/api/bookings", ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get("page") ?? "1");
    const roomId = url.searchParams.get("roomId");
    const all = getBookings().filter((b) => !roomId || b.roomId === roomId);
    return HttpResponse.json({
      items: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
      page,
      pageSize: PAGE_SIZE,
      total: all.length,
    });
  }),

  msw.post("/api/bookings", async ({ request }) => {
    const body = (await request.json()) as CreateBookingDto;
    const room = roomsPayload.items.find((r) => r.id === body.roomId);
    if (!room) return problem(404, "Not Found", "Аудитория не найдена");
    if (room.status === "maintenance") return problem(409, "Conflict", "Аудитория на обслуживании");

    const start = Date.parse(body.startsAt);
    const end = Date.parse(body.endsAt);
    if (end <= start) return problem(400, "Bad Request", "Время окончания должно быть позже начала");

    const clash = getBookings().some(
      (b) => b.roomId === body.roomId && start < Date.parse(b.endsAt) && Date.parse(b.startsAt) < end
    );
    if (clash) return problem(409, "Conflict", "Аудитория уже забронирована на это время");

    const created: BookingDto = {
      id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      roomId: room.id,
      roomCode: room.code,
      roomName: room.name,
      bookedBy: body.bookedBy,
      startsAt: new Date(start).toISOString(),
      endsAt: new Date(end).toISOString(),
    };
    addBooking(created);
    return HttpResponse.json(created, { status: 201 });
  }),

  msw.delete("/api/bookings/:id", ({ params }) =>
    removeBooking(String(params.id))
      ? new HttpResponse(null, { status: 204 })
      : problem(404, "Not Found", "Бронь не найдена")
  ),
];