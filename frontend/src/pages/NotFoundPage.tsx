import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Paper, Stack, Typography } from '@mui/material'
import { SentimentDissatisfiedOutlined } from '@mui/icons-material'
import { BackgroundGlow } from '@/layout/BackgroundGlow'
import { usePageTitle } from '@/hooks/usePageTitle'

export function NotFoundPage() {
  usePageTitle('Страница не найдена')

  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 3 }}>
      <BackgroundGlow />
      <Paper
        sx={{
          p: { xs: 3, sm: 4 },
          maxWidth: 460,
          width: '100%',
          textAlign: 'center',
          border: 1,
          borderColor: 'divider',
          borderRadius: 4,
        }}
      >
        <Stack spacing={2} sx={{ alignItems: 'center' }}>
          <SentimentDissatisfiedOutlined sx={{ fontSize: 56, color: 'primary.main' }} />
          <Typography variant="h2">404</Typography>
          <Typography variant="h4">Страница не найдена</Typography>
          <Typography variant="body2" color="text.secondary">
            Возможно, ссылка устарела или в адресе опечатка.
          </Typography>
          <Button component={RouterLink} to="/catalog" variant="contained">
            Перейти в каталог
          </Button>
        </Stack>
      </Paper>
    </Box>
  )
}