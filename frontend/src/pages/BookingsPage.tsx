import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Box, CircularProgress, Stack, Typography } from "@mui/material";
import { fetchAllRooms, type RoomDto } from "@/api/roomsApi";
import { getErrorMessage } from "@/api/errors";
import { BookingForm } from "@/components/BookingForm";
import { BookingsList } from "@/components/BookingsList";

export function BookingsPage() {
  const [searchParams] = useSearchParams();
  const initialRoomId = searchParams.get("room") ?? undefined;
  const [rooms, setRooms] = useState<RoomDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    fetchAllRooms()
      .then((items) => { if (mounted) setRooms(items); })
      .catch((e) => { if (mounted) setError(getErrorMessage(e, "Ошибка загрузки")); });
    return () => { mounted = false; };
  }, []);

  if (error) return <Typography color="error">Не удалось загрузить аудитории: {error}</Typography>;
  if (!rooms) return <Box sx={{ p: 3, display: "grid", placeItems: "center" }}><CircularProgress /></Box>;

  return (
    <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "360px 1fr" }, alignItems: "start" }}>
      <BookingForm
        rooms={rooms}
        initialRoomId={initialRoomId}
        onCreated={() => setReloadKey((k) => k + 1)}
      />
      <Stack spacing={1}>
        <Typography variant="h6">Текущие и предстоящие брони</Typography>
        <BookingsList reloadKey={reloadKey} />
      </Stack>
    </Box>
  );
}