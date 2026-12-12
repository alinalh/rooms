import {
  Box,
  Button,
  Card,
  Chip,
  Stack,
  Typography,
} from '@mui/material'
import {
  EventAvailableOutlined,
  Groups2Outlined,
  VisibilityOutlined,
} from '@mui/icons-material'
import type { RoomDto } from '@/api/roomsApi'
import { EQUIP_LABEL, STATUS_COLOR, STATUS_LABEL } from './roomLabels'

interface RoomCardProps {
  room: RoomDto
  onView: (room: RoomDto) => void
  onBook: (room: RoomDto) => void
}

export function RoomCard({ room, onView, onBook }: RoomCardProps) {
  const visibleEquipment = room.equipment.slice(0, 3)
  const hiddenCount = room.equipment.length - visibleEquipment.length

  return (
    <Card>
      <Stack spacing={1.5} sx={{ p: 2 }}>
        <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Аудитория {room.code}
            </Typography>
            <Typography variant="h4">{room.name}</Typography>
          </Box>
          <Chip
            label={STATUS_LABEL[room.status]}
            size="small"
            color={STATUS_COLOR[room.status]}
            variant={room.status === 'maintenance' ? 'outlined' : 'filled'}
          />
        </Stack>

        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
          <Chip
            icon={<Groups2Outlined />}
            label={`${room.capacity} мест`}
            size="small"
            variant="outlined"
          />
          {visibleEquipment.map((key) => (
            <Chip key={key} label={EQUIP_LABEL[key] ?? key} size="small" variant="outlined" />
          ))}
          {hiddenCount > 0 && <Chip label={`+${hiddenCount}`} size="small" variant="outlined" />}
        </Stack>

        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            startIcon={<VisibilityOutlined />}
            onClick={() => onView(room)}
            sx={{ flex: 1 }}
          >
            Подробнее
          </Button>
          <Button
            size="small"
            variant="contained"
            startIcon={<EventAvailableOutlined />}
            disabled={room.status === 'maintenance'}
            onClick={() => onBook(room)}
            sx={{ flex: 1 }}
          >
            Забронировать
          </Button>
        </Stack>
      </Stack>
    </Card>
  )
}