import { useEffect, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Chip, Stack,
  Typography, List, ListItem, ListItemText, CircularProgress,
} from "@mui/material";
import type { RoomDto } from "@/api/roomsApi";
import { fetchBookings, type BookingDto } from "@/api/bookingsApi";
import { getErrorMessage } from "@/api/errors";
import { formatRange } from "@/utils/dateTime";
import { EQUIP_LABEL, STATUS_COLOR, STATUS_LABEL } from "@/components/RoomsTable/roomLabels";

interface Props {
  room: RoomDto | null;
  onClose: () => void;
  onBook?: (room: RoomDto) => void;
}

export function RoomDetailsDialog({ room, onClose, onBook }: Props) {
  const roomId = room?.id;
  const [bookings, setBookings] = useState<BookingDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) return;
    let mounted = true;
    setBookings(null);
    setError(null);
    fetchBookings({ roomId })
      .then((data) => { if (mounted) setBookings(data.items); })
      .catch((e) => { if (mounted) setError(getErrorMessage(e)); });
    return () => { mounted = false; };
  }, [roomId]);

  return (
    <Dialog open={room !== null} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="room-dialog-title">
      {room && (
        <>
          <DialogTitle id="room-dialog-title">
            Аудитория {room.code} · {room.name}
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap", alignItems: "center" }}>
                <Chip label={STATUS_LABEL[room.status]} size="small" color={STATUS_COLOR[room.status]} />
                <Typography variant="body2">Вместимость: {room.capacity}</Typography>
              </Stack>

              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                {room.equipment.map((k) => (
                  <Chip key={k} label={EQUIP_LABEL[k] ?? k} size="small" variant="outlined" />
                ))}
              </Stack>

              <div>
                <Typography variant="subtitle2">Ближайшие брони</Typography>
                {error && <Typography color="error">Не удалось загрузить брони: {error}</Typography>}
                {!error && bookings === null && <CircularProgress size={20} sx={{ mt: 1 }} />}
                {!error && bookings?.length === 0 && (
                  <Typography variant="body2" color="text.secondary">Предстоящих броней нет</Typography>
                )}
                {!error && bookings && bookings.length > 0 && (
                  <List dense disablePadding>
                    {bookings.map((b) => (
                      <ListItem key={b.id} disableGutters>
                        <ListItemText primary={formatRange(b.startsAt, b.endsAt)} secondary={b.bookedBy} />
                      </ListItem>
                    ))}
                  </List>
                )}
              </div>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose}>Закрыть</Button>
            {onBook && (
              <Button variant="contained" disabled={room.status === "maintenance"} onClick={() => onBook(room)}>
                Забронировать
              </Button>
            )}
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}