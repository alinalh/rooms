import {
  Chip,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { EventAvailableOutlined, VisibilityOutlined } from '@mui/icons-material'
import type { RoomDto } from '@/api/roomsApi'
import { EQUIP_LABEL, STATUS_COLOR, STATUS_LABEL } from './roomLabels'

interface RoomsTableProps {
  rooms: RoomDto[]
  onView: (room: RoomDto) => void
  onBook: (room: RoomDto) => void
}

export function RoomsTable({ rooms, onView, onBook }: RoomsTableProps) {
  return (
    <TableContainer component={Paper} sx={{ border: 1, borderColor: 'divider', borderRadius: 3 }}>
      <Table size="small" aria-label="Каталог аудиторий">
        <TableHead>
          <TableRow>
            <TableCell width={110}>Номер</TableCell>
            <TableCell>Название</TableCell>
            <TableCell width={150} align="right">
              Вместимость
            </TableCell>
            <TableCell>Оборудование</TableCell>
            <TableCell width={160}>Статус</TableCell>
            <TableCell width={120} align="center">
              Действия
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rooms.map((room) => (
            <TableRow key={room.id} hover>
              <TableCell sx={{ color: 'text.secondary' }}>{room.code}</TableCell>
              <TableCell>
                <Typography sx={{ fontWeight: 600 }}>{room.name}</Typography>
              </TableCell>
              <TableCell align="right">{room.capacity}</TableCell>
              <TableCell>
                <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
                  {room.equipment.map((key) => (
                    <Chip
                      key={key}
                      label={EQUIP_LABEL[key] ?? key}
                      size="small"
                      variant="outlined"
                    />
                  ))}
                </Stack>
              </TableCell>
              <TableCell>
                <Chip
                  label={STATUS_LABEL[room.status]}
                  size="small"
                  color={STATUS_COLOR[room.status]}
                  variant={room.status === 'maintenance' ? 'outlined' : 'filled'}
                />
              </TableCell>
              <TableCell align="center">
                <IconButton
                  size="small"
                  title="Подробнее"
                  aria-label={`Подробнее об аудитории ${room.code}`}
                  onClick={() => onView(room)}
                >
                  <VisibilityOutlined fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  color="primary"
                  title="Забронировать"
                  aria-label={`Забронировать аудиторию ${room.code}`}
                  disabled={room.status === 'maintenance'}
                  onClick={() => onBook(room)}
                >
                  <EventAvailableOutlined fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}