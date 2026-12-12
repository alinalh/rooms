import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Button,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { SearchOffOutlined } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { fetchAllRooms, type RoomDto } from '@/api/roomsApi'
import { getErrorMessage } from '@/api/errors'
import { PageHeader } from '@/components/common/PageHeader'
import { ErrorState } from '@/components/common/ErrorState'
import { EmptyState } from '@/components/common/EmptyState'
import { RoomsTable } from '@/components/RoomsTable'
import { RoomCard } from '@/components/RoomsTable/RoomCard'
import {
  DEFAULT_ROOM_FILTERS,
  RoomFilters,
  type RoomFilterState,
} from '@/components/RoomsTable/RoomFilters'
import { EQUIP_LABEL } from '@/components/RoomsTable/roomLabels'
import { RoomDetailsDialog } from '@/components/RoomDetailsDialog'
import { usePageTitle } from '@/hooks/usePageTitle'

export function CatalogPage() {
  usePageTitle('Каталог аудиторий')
  const navigate = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const [rooms, setRooms] = useState<RoomDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [viewed, setViewed] = useState<RoomDto | null>(null)
  const [filters, setFilters] = useState<RoomFilterState>(DEFAULT_ROOM_FILTERS)

  useEffect(() => {
    let cancelled = false
    setLoading(true)

    fetchAllRooms()
      .then((items) => {
        if (cancelled) return
        setRooms(items)
        setError(null)
      })
      .catch((cause) => {
        if (!cancelled) setError(getErrorMessage(cause, 'Ошибка загрузки'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const updateFilters = useCallback((patch: Partial<RoomFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }))
  }, [])

  const resetFilters = useCallback(() => setFilters(DEFAULT_ROOM_FILTERS), [])

  const active =
    filters.query.trim() !== '' ||
    filters.status !== 'all' ||
    filters.minCapacity > 0 ||
    filters.equipment.length > 0

  const filtered = useMemo(() => {
    const query = filters.query.trim().toLowerCase()

    const result = rooms.filter((room) => {
      const matchesQuery =
        query === '' ||
        room.code.toLowerCase().includes(query) ||
        room.name.toLowerCase().includes(query) ||
        room.equipment.some((key) => (EQUIP_LABEL[key] ?? key).toLowerCase().includes(query))

      const matchesStatus = filters.status === 'all' || room.status === filters.status
      const matchesCapacity = room.capacity >= filters.minCapacity
      const matchesEquipment = filters.equipment.every((key) => room.equipment.includes(key))

      return matchesQuery && matchesStatus && matchesCapacity && matchesEquipment
    })

    return result.sort((a, b) => {
      if (filters.sort === 'capacity') return a.capacity - b.capacity
      if (filters.sort === 'name') return a.name.localeCompare(b.name, 'ru')
      return a.code.localeCompare(b.code, 'ru', { numeric: true })
    })
  }, [rooms, filters])

  const bookRoom = (room: RoomDto) => {
    setViewed(null)
    navigate(`/bookings?room=${encodeURIComponent(room.id)}`)
  }

  const showSkeleton = loading && rooms.length === 0
  const showError = Boolean(error) && rooms.length === 0

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Каталог аудиторий"
        subtitle="Подберите аудиторию по вместимости, оборудованию и статусу."
      />

      <RoomFilters value={filters} onChange={updateFilters} />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' } }}
      >
        <Typography variant="body2" color="text.secondary">
          {loading && rooms.length > 0
            ? 'Обновляем данные…'
            : `Найдено ${filtered.length} из ${rooms.length}`}
        </Typography>
        {active && (
          <Button size="small" onClick={resetFilters}>
            Сбросить фильтры
          </Button>
        )}
      </Stack>

      {error && rooms.length > 0 && (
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

      {showError ? (
        <ErrorState message={error ?? 'Ошибка загрузки'} onRetry={() => setReloadKey((key) => key + 1)} />
      ) : showSkeleton ? (
        <Stack spacing={1.5} aria-label="Загрузка каталога">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} variant="rounded" height={72} />
          ))}
        </Stack>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<SearchOffOutlined sx={{ fontSize: 44 }} />}
          title="Ничего не нашлось"
          description="Попробуйте изменить запрос или сбросить фильтры."
          action={
            <Button variant="outlined" onClick={resetFilters}>
              Сбросить фильтры
            </Button>
          }
        />
      ) : isMobile ? (
        <Stack spacing={1.5}>
          {filtered.map((room) => (
            <RoomCard key={room.id} room={room} onView={setViewed} onBook={bookRoom} />
          ))}
        </Stack>
      ) : (
        <RoomsTable rooms={filtered} onView={setViewed} onBook={bookRoom} />
      )}

      <RoomDetailsDialog room={viewed} onClose={() => setViewed(null)} onBook={bookRoom} />
    </Stack>
  )
}