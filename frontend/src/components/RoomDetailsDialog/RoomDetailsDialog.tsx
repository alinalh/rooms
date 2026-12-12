import { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material'
import type { RoomDto } from '@/api/roomsApi'
import { fetchBookings, type BookingDto } from '@/api/bookingsApi'
import { getErrorMessage } from '@/api/errors'
import { formatRange } from '@/utils/dateTime'
import { EQUIP_LABEL, STATUS_COLOR, STATUS_LABEL } from '@/components/RoomsTable/roomLabels'

interface Props {
  room: RoomDto | null
  onClose: () => void
  onBook?: (room: RoomDto) => void
}

export function RoomDetailsDialog({ room, onClose, onBook }: Props) {
  const roomId = room?.id
  const [bookings, setBookings] = useState<BookingDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!roomId) return

    let cancelled = false
    setBookings(null)
    setError(null)

    fetchBookings({ roomId, pageSize: 100 })
      .then((data) => {
        if (!cancelled) setBookings(data.items)
      })
      .catch((cause) => {
        if (!cancelled) setError(getErrorMessage(cause))
      })

    return () => {
      cancelled = true
    }
  }, [roomId, reloadKey])

  const upcoming = useMemo(
    () =>
      (bookings ?? [])
        .filter((booking) => Date.parse(booking.endsAt) >= Date.now())
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
    [bookings],
  )

  const now = Date.now()
  const current = upcoming.find(
    (booking) => Date.parse(booking.startsAt) <= now && now < Date.parse(booking.endsAt),
  )

  return (
    <Dialog
      open={room !== null}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="room-dialog-title"
    >
      {room && (
        <>
          <DialogTitle id="room-dialog-title" sx={{ pb: 1.5 }}>
            <Stack
              direction="row"
              spacing={1.5}
              sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
            >
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Аудитория {room.code}
                </Typography>
                <Typography variant="h3">{room.name}</Typography>
              </Box>
              <Chip
                label={STATUS_LABEL[room.status]}
                size="small"
                color={STATUS_COLOR[room.status]}
                variant={room.status === 'maintenance' ? 'outlined' : 'filled'}
              />
            </Stack>
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={2.5}>
              <Stack direction="row" spacing={2.5} sx={{ alignItems: 'center' }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Вместимость
                  </Typography>
                  <Typography variant="h4">{room.capacity} мест</Typography>
                </Box>
                <Divider orientation="vertical" flexItem />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Сейчас
                  </Typography>
                  <Typography
                    variant="h4"
                    color={room.status === 'maintenance' ? 'text.secondary' : current ? 'warning.main' : 'success.main'}
                  >
                    {room.status === 'maintenance' ? 'На обслуживании' : current ? 'Занята' : 'Свободна'}
                  </Typography>
                </Box>
              </Stack>

              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Оборудование
                </Typography>
                <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
                  {room.equipment.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                      Не указано
                    </Typography>
                  )}
                  {room.equipment.map((key) => (
                    <Chip key={key} label={EQUIP_LABEL[key] ?? key} size="small" variant="outlined" />
                  ))}
                </Stack>
              </Box>

              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Ближайшие брони
                </Typography>

                {error && (
                  <Alert
                    severity="error"
                    action={
                      <Button color="inherit" size="small" onClick={() => setReloadKey((key) => key + 1)}>
                        Повторить
                      </Button>
                    }
                  >
                    {error}
                  </Alert>
                )}

                {!error && bookings === null && (
                  <Stack spacing={1} sx={{ alignItems: 'center', py: 1 }}>
                    <CircularProgress size={22} />
                  </Stack>
                )}

                {!error && bookings !== null && upcoming.length === 0 && (
                  <Typography variant="body2" color="text.secondary">
                    Ближайших броней нет — аудиторию можно занимать.
                  </Typography>
                )}

                {!error && upcoming.length > 0 && (
                  <List dense disablePadding>
                    {upcoming.map((booking) => (
                      <ListItem key={booking.id} disableGutters divider>
                        <ListItemText
                          primary={formatRange(booking.startsAt, booking.endsAt)}
                          secondary={booking.bookedBy}
                        />
                      </ListItem>
                    ))}
                  </List>
                )}
              </Box>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={onClose}>Закрыть</Button>
            {onBook && (
              <Button
                variant="contained"
                disabled={room.status === 'maintenance'}
                onClick={() => onBook(room)}
              >
                Забронировать
              </Button>
            )}
          </DialogActions>
        </>
      )}
    </Dialog>
  )
}