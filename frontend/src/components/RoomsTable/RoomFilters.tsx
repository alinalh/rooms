import {
  Autocomplete,
  MenuItem,
  Paper,
  Stack,
  TextField,
} from '@mui/material'
import { SearchOutlined } from '@mui/icons-material'
import type { RoomStatus } from '@/api/roomsApi'
import { EQUIP_LABEL } from '@/components/RoomsTable/roomLabels'

export type RoomStatusFilter = 'all' | RoomStatus
export type RoomSort = 'code' | 'capacity' | 'name'

export interface RoomFilterState {
  query: string
  status: RoomStatusFilter
  minCapacity: number
  equipment: string[]
  sort: RoomSort
}

export const DEFAULT_ROOM_FILTERS: RoomFilterState = {
  query: '',
  status: 'all',
  minCapacity: 0,
  equipment: [],
  sort: 'code',
}

interface RoomFiltersProps {
  value: RoomFilterState
  onChange: (patch: Partial<RoomFilterState>) => void
}

const STATUS_OPTIONS: { value: RoomStatusFilter; label: string }[] = [
  { value: 'all', label: 'Все статусы' },
  { value: 'available', label: 'Доступна' },
  { value: 'booked', label: 'Забронирована' },
  { value: 'maintenance', label: 'На обслуживании' },
]

const CAPACITY_OPTIONS = [
  { value: 0, label: 'Любая' },
  { value: 10, label: 'От 10' },
  { value: 20, label: 'От 20' },
  { value: 30, label: 'От 30' },
  { value: 50, label: 'От 50' },
]

const SORT_OPTIONS: { value: RoomSort; label: string }[] = [
  { value: 'code', label: 'По номеру' },
  { value: 'capacity', label: 'По вместимости' },
  { value: 'name', label: 'По названию' },
]

export function RoomFilters({ value, onChange }: RoomFiltersProps) {
  const equipmentOptions = Object.keys(EQUIP_LABEL)

  return (
    <Paper sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 3 }}>
      <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
        <TextField
          size="small"
          label="Поиск"
          placeholder="Номер или название"
          value={value.query}
          onChange={(event) => onChange({ query: event.target.value })}
          sx={{ flex: '1 1 260px', minWidth: { xs: '100%', md: 240 } }}
          slotProps={{
            input: {
              startAdornment: <SearchOutlined fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />,
            },
          }}
        />

        <TextField
          select
          size="small"
          label="Статус"
          value={value.status}
          onChange={(event) => onChange({ status: event.target.value as RoomStatusFilter })}
          sx={{ flex: '0 1 190px', minWidth: { xs: '100%', sm: 160 } }}
        >
          {STATUS_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Вместимость"
          value={value.minCapacity}
          onChange={(event) => onChange({ minCapacity: Number(event.target.value) })}
          sx={{ flex: '0 1 190px', minWidth: { xs: '100%', sm: 150 } }}
        >
          {CAPACITY_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>

        <Autocomplete
          multiple
          size="small"
          options={equipmentOptions}
          value={value.equipment}
          onChange={(_event, next) => onChange({ equipment: next })}
          getOptionLabel={(option) => EQUIP_LABEL[option] ?? option}
          limitTags={2}
          renderInput={(params) => (
            <TextField {...params} label="Оборудование" placeholder="Любое" />
          )}
          sx={{ flex: '1 1 220px', minWidth: { xs: '100%', sm: 200 } }}
        />

        <TextField
          select
          size="small"
          label="Сортировка"
          value={value.sort}
          onChange={(event) => onChange({ sort: event.target.value as RoomSort })}
          sx={{ flex: '0 1 180px', minWidth: { xs: '100%', sm: 150 } }}
        >
          {SORT_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
    </Paper>
  )
}