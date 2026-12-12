import { Box } from '@mui/material'
import { Outlet } from 'react-router-dom'
import { Header } from '@/components/Header'
import { BackgroundGlow } from './BackgroundGlow'

export function AppLayout() {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <BackgroundGlow />
      <Header />
      <Box
        component="main"
        sx={{
          flex: 1,
          width: '100%',
          maxWidth: 1200,
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          py: { xs: 2.5, md: 4 },
          pb: { xs: 12, md: 5 },
        }}
      >
        <Outlet />
      </Box>
      <Box
        component="footer"
        sx={{ pb: { xs: 11, md: 3 }, textAlign: 'center' }}
      >
        <Box component="span" sx={{ typography: 'caption', color: 'text.secondary' }}>
          Room Booking · учебный проект · данные в браузере
        </Box>
      </Box>
    </Box>
  )
}
