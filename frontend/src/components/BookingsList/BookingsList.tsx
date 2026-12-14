import { useEffect, useState } from "react";
import {
  Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText,
  DialogTitle, Pagination, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography,
} from "@mui/material";
import {
  cancelBooking, fetchBookings, type BookingDto, type BookingsResponseDto,
} from "@/api/bookingsApi";
import { getErrorMessage } from "@/api/errors";
import { formatRange } from "@/utils/dateTime";
import { useAuth } from "@/context/auth";

interface Props {
  /** Меняется, когда снаружи создана новая бронь, и список нужно перезагрузить */
  reloadKey?: number;
}

export function BookingsList({ reloadKey = 0 }: Props) {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<BookingsResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toCancel, setToCancel] = useState<BookingDto | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchBookings({ page })
      .then((res) => { if (mounted) { setData(res); setError(null); } })
      .catch((e) => { if (mounted) setError(getErrorMessage(e, "Ошибка загрузки")); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [page, version, reloadKey]);

  async function confirmCancel() {
    if (!toCancel) return;
    try {
      await cancelBooking(toCancel.id);
      setToCancel(null);
      setCancelError(null);
      // если отменили последнюю бронь на странице, возвращаемся на предыдущую
      if (data && data.items.length === 1 && page > 1) setPage(page - 1);
      else setVersion((v) => v + 1);
    } catch (e) {
      setCancelError(getErrorMessage(e, "Не удалось отменить бронь"));
    }
  }

  function closeDialog() {
    setToCancel(null);
    setCancelError(null);
  }

  if (error) return <Typography color="error">Не удалось загрузить брони: {error}</Typography>;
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
              <TableCell>Аудитория</TableCell>
              <TableCell>Когда</TableCell>
              <TableCell>На чьё имя</TableCell>
              <TableCell width={120} align="center">Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ color: "text.secondary" }}>
                  Предстоящих броней нет
                </TableCell>
              </TableRow>
            )}
            {data.items.map((b) => (
              <TableRow key={b.id} hover>
                <TableCell>{b.roomCode} · {b.roomName}</TableCell>
                <TableCell>{formatRange(b.startsAt, b.endsAt)}</TableCell>
                <TableCell>{b.bookedBy}</TableCell>
                <TableCell align="center">
                  {user?.id === b.userId && (
                    <Button size="small" color="error" onClick={() => setToCancel(b)}>
                      Отменить
                    </Button>
                  )}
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
                : type === "next" ? "Следующая страница"
                : type === "previous" ? "Предыдущая страница"
                : type === "first" ? "Первая страница"
                : type === "last" ? "Последняя страница"
                : "…"
            }
          />
        </Box>
      )}

      <Dialog open={toCancel !== null} onClose={closeDialog} aria-labelledby="cancel-dialog-title">
        <DialogTitle id="cancel-dialog-title">Отменить бронь?</DialogTitle>
        <DialogContent>
          {toCancel && (
            <DialogContentText>
              Аудитория {toCancel.roomCode}, {formatRange(toCancel.startsAt, toCancel.endsAt)}, {toCancel.bookedBy}.
            </DialogContentText>
          )}
          {cancelError && <Alert severity="error" sx={{ mt: 2 }}>{cancelError}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>Нет, оставить</Button>
          <Button color="error" variant="contained" onClick={confirmCancel}>Да, отменить</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}