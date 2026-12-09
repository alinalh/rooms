import { useState, type FormEvent } from "react";
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import type { RoomDto } from "@/api/roomsApi";
import { createBooking, type BookingDto, type CreateBookingDto } from "@/api/bookingsApi";
import { getErrorMessage } from "@/api/errors";
import { useAuth } from "@/context/auth";
import { formatRange, localToIso } from "@/utils/dateTime";

interface Props {
  rooms: RoomDto[];
  /** Аудитория, выбранная заранее (например, нажатием «Забронировать» в каталоге) */
  initialRoomId?: string | undefined;
  onCreated?: (booking: BookingDto) => void;
}

/** Проверяет поля формы. Возвращает текст ошибки или готовое тело запроса. */
function validate(v: { roomId: string; bookedBy: string; date: string; start: string; end: string }):
  { error: string } | { payload: CreateBookingDto } {
  if (!v.roomId) return { error: "Выберите аудиторию" };
  if (!v.bookedBy.trim()) return { error: "Укажите, на чьё имя бронь" };

  const startsAt = localToIso(v.date, v.start);
  const endsAt = localToIso(v.date, v.end);
  if (!startsAt || !endsAt) return { error: "Укажите дату, время начала и окончания" };
  if (new Date(endsAt) <= new Date(startsAt)) return { error: "Время окончания должно быть позже начала" };
  if (new Date(endsAt) <= new Date()) return { error: "Нельзя бронировать на прошедшее время" };

  return { payload: { roomId: v.roomId, bookedBy: v.bookedBy.trim(), startsAt, endsAt } };
}

export function BookingForm({ rooms, initialRoomId, onCreated }: Props) {
  const { user } = useAuth();
  const [roomId, setRoomId] = useState(initialRoomId ?? "");
  // null = пользователь ещё не трогал поле, тогда подставляем имя из настроек
  const [nameInput, setNameInput] = useState<string | null>(null);
  const bookedBy = nameInput ?? user?.name ?? "";
  const [date, setDate] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSuccess(null);

    const result = validate({ roomId, bookedBy, date, start, end });
    if ("error" in result) {
      setError(result.error);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const booking = await createBooking(result.payload);
      setSuccess(`Бронь создана: аудитория ${booking.roomCode}, ${formatRange(booking.startsAt, booking.endsAt)}`);
      setStart("");
      setEnd("");
      onCreated?.(booking);
    } catch (err) {
      setError(getErrorMessage(err, "Не удалось создать бронь"));
    } finally {
      setSubmitting(false);
    }
  }

  const shrink = { inputLabel: { shrink: true } };

  return (
    <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: "1px solid #eef0f3" }}>
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <Stack spacing={2}>
          <Typography variant="h6">Новая бронь</Typography>

          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}

          <TextField
            select
            required
            fullWidth
            label="Аудитория"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            slotProps={{ select: { native: true }, ...shrink }}
          >
            <option value="">Выберите аудиторию</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id} disabled={r.status === "maintenance"}>
                {r.code} — {r.name}{r.status === "maintenance" ? " (на обслуживании)" : ""}
              </option>
            ))}
          </TextField>

          <TextField
            required
            fullWidth
            label="На чьё имя"
            value={bookedBy}
            onChange={(e) => setNameInput(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 100 } }}
          />

          <TextField
            required
            fullWidth
            type="date"
            label="Дата"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            slotProps={shrink}
          />

          <Stack direction="row" spacing={2}>
            <TextField
              required
              fullWidth
              type="time"
              label="Начало"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              slotProps={shrink}
            />
            <TextField
              required
              fullWidth
              type="time"
              label="Конец"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              slotProps={shrink}
            />
          </Stack>

          <Button type="submit" variant="contained" disabled={submitting}>
            Забронировать
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
}