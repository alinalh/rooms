import { useEffect, useState } from "react";
import {
  Paper, Table, TableHead, TableRow, TableCell, TableBody,
  Chip, CircularProgress, Box, IconButton, Stack, Typography, Pagination
} from "@mui/material";
import { VisibilityOutlined, EventAvailableOutlined, Groups2Outlined } from "@mui/icons-material";
import { fetchRooms, type RoomDto, type RoomsResponseDto } from "@/api/roomsApi";
import { getErrorMessage } from "@/api/errors";
import { RoomDetailsDialog } from "@/components/RoomDetailsDialog";
import { EQUIP_LABEL, STATUS_COLOR, STATUS_LABEL } from "./roomLabels";

const PAGINATION_LABELS = {
  first: "Первая страница",
  last: "Последняя страница",
  next: "Следующая страница",
  previous: "Предыдущая страница",
} as const;

export interface RoomsTableProps {
  /** Вызывается, когда пользователь нажимает «Забронировать» у аудитории */
  onBook?: (room: RoomDto) => void;
}

export function RoomsTable({ onBook }: RoomsTableProps) {
  const [page, setPage]       = useState(1);
  const [data, setData]       = useState<RoomsResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [viewed, setViewed]   = useState<RoomDto | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await fetchRooms(page);
        if (mounted) { setData(res); setError(null); }
      } catch (e) {
        if (mounted) setError(getErrorMessage(e, "Ошибка загрузки"));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [page]);

  if (error) return <Box sx={{ p: 3 }}><Typography color="error">Не удалось загрузить данные: {error}</Typography></Box>;
  if (!data) return <Box sx={{ p: 3, display: "grid", placeItems: "center" }}><CircularProgress /></Box>;

  const pageCount = Math.max(1, Math.ceil(data.total / (data.pageSize || 20)));

  return (
    <>
      <Paper
        elevation={0}
        sx={{ borderRadius: 2, overflow: "hidden", border: "1px solid #eef0f3", opacity: loading ? 0.6 : 1 }}
      >
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell width={100}>Номер</TableCell>
              <TableCell>Название</TableCell>
              <TableCell width={160} align="right">Вместимость</TableCell>
              <TableCell>Оборудование</TableCell>
              <TableCell width={170}>Статус</TableCell>
              <TableCell width={120} align="center">Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ color: "text.secondary" }}>Аудиторий пока нет</TableCell>
              </TableRow>
            )}
            {data.items.map((r) => (
              <TableRow key={r.id} hover>
                <TableCell sx={{ color: "text.secondary" }}>{r.code}</TableCell>
                <TableCell>
                  <Stack spacing={0.5}>
                    <Typography sx={{ fontWeight: 600 }}>
                      {r.name}
                    </Typography>
                  </Stack>
                </TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end", alignItems: "center" }}>
                    <Groups2Outlined fontSize="small" />
                    <span>{r.capacity}</span>
                  </Stack>
                </TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                    {r.equipment.map((k) => <Chip key={k} label={EQUIP_LABEL[k] ?? k} size="small" variant="outlined" />)}
                  </Stack>
                </TableCell>
                <TableCell>
                  <Chip
                    label={STATUS_LABEL[r.status]}
                    size="small"
                    color={STATUS_COLOR[r.status]}
                    variant={r.status === "maintenance" ? "outlined" : "filled"}
                  />
                </TableCell>
                <TableCell align="center">
                  <IconButton
                    size="small"
                    title="Просмотр"
                    aria-label={`Просмотр аудитории ${r.code}`}
                    onClick={() => setViewed(r)}
                  >
                    <VisibilityOutlined fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="primary"
                    title="Забронировать"
                    aria-label={`Забронировать аудиторию ${r.code}`}
                    disabled={!onBook || r.status === "maintenance"}
                    onClick={() => onBook?.(r)}
                  >
                    <EventAvailableOutlined fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      {pageCount > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
          <Pagination
            count={pageCount}
            page={page}
            onChange={(_, p) => setPage(p)}
            getItemAriaLabel={(type, p, selected) =>
              type === "page"
                ? (selected ? `Страница ${p}` : `Перейти на страницу ${p}`)
                : type === "start-ellipsis" || type === "end-ellipsis"
                  ? "…"
                  : PAGINATION_LABELS[type]
            }
          />
        </Box>
      )}

      <RoomDetailsDialog
        room={viewed}
        onClose={() => setViewed(null)}
        onBook={onBook ? (room) => { setViewed(null); onBook(room); } : undefined}
      />
    </>
  );
}