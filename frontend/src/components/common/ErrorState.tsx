import { Button, Paper, Typography } from '@mui/material'
import { ErrorOutlineRounded, RefreshOutlined } from '@mui/icons-material'

interface ErrorStateProps {
  message: string
  onRetry?: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <Paper sx={{ p: 3, border: 1, borderColor: 'divider', borderRadius: 3, textAlign: 'center' }}>
      <ErrorOutlineRounded color="error" sx={{ fontSize: 40 }} />
      <Typography variant="h4" sx={{ mt: 1 }}>
        Не удалось загрузить данные
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
        {message}
      </Typography>
      {onRetry && (
        <Button variant="outlined" startIcon={<RefreshOutlined />} onClick={onRetry}>
          Повторить
        </Button>
      )}
    </Paper>
  )
}