import { useState, type FormEvent } from "react";
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import { useAuth } from "@/context/auth";
import { getErrorMessage } from "@/api/errors";

export function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const [input, setInput] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const name = input ?? user?.name ?? "";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await updateProfile({ name: name.trim() });
      setInput(null);
      setSaved(true);
    } catch (cause) {
      setError(getErrorMessage(cause, "Не удалось сохранить имя"));
    }
  }

  return (
    <Paper elevation={0} sx={{ p: 2, maxWidth: 420, borderRadius: 2, border: "1px solid #eef0f3" }}>
      <Box component="form" onSubmit={handleSubmit}>
        <Stack spacing={2}>
          <Typography variant="h6">Настройки</Typography>
          <Typography variant="body2" color="text.secondary">
            Имя показывается в шапке и подставляется в форму бронирования.
          </Typography>
          {saved && <Alert severity="success">Сохранено</Alert>}
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Ваше имя"
            value={name}
            onChange={(e) => { setInput(e.target.value); setSaved(false); }}
            slotProps={{ htmlInput: { maxLength: 100 } }}
          />
          <Button type="submit" variant="contained">Сохранить</Button>
        </Stack>
      </Box>
    </Paper>
  );
}