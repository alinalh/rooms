import type { ReactNode } from 'react'
import { Box, Stack, Typography } from '@mui/material'
import { CheckCircleRounded } from '@mui/icons-material'
import { Logo } from '@/components/Logo'
import { ThemeToggleButton } from '@/components/ThemeToggleButton'

const FEATURES = [
  'Каталог с фильтрами по оборудованию',
  'Проверка пересечений по времени',
  'Светлая и тёмная темы',
]

/** Общий каркас для входа и регистрации: слева - бренд, справа - форма. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' },
      }}
    >
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 4,
          p: { md: 6, lg: 8 },
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(150deg, #312e81 0%, #4f46e5 48%, #0ea5e9 100%)',
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            width: 420,
            height: 420,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.18)',
            top: -140,
            right: -120,
          }}
        />
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            width: 320,
            height: 320,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.14)',
            bottom: -120,
            left: -80,
          }}
        />

        <Box sx={{ position: 'relative' }}>
          <Logo size={40} />
        </Box>

        <Box sx={{ position: 'relative', maxWidth: 480 }}>
          <Typography
            variant="h2"
            sx={{ fontSize: { md: '2.1rem', lg: '2.6rem' }, lineHeight: 1.15, mb: 2 }}
          >
            Аудитории, брони и расписание — в одном месте
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.82)', mb: 3 }}>
            Найдите свободную аудиторию, забронируйте её за минуту и следите за
            расписанием.
          </Typography>
          <Stack spacing={1.5}>
            {FEATURES.map((feature) => (
              <Stack key={feature} direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                <CheckCircleRounded sx={{ fontSize: 18, color: '#a5f3fc' }} />
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                  {feature}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Typography
          variant="caption"
          sx={{ position: 'relative', color: 'rgba(255,255,255,0.6)' }}
        >
          Учебный проект
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          p: { xs: 2.5, sm: 4, md: 5 },
          minHeight: '100dvh',
        }}
      >
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: { xs: 'block', md: 'none' } }}>
            <Logo size={34} />
          </Box>
          <Box sx={{ ml: 'auto' }}>
            <ThemeToggleButton />
          </Box>
        </Stack>

        <Box sx={{ flex: 1, display: 'grid', placeItems: 'center', py: { xs: 4, md: 2 } }}>
          <Box sx={{ width: '100%', maxWidth: 420 }}>{children}</Box>
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
          © {new Date().getFullYear()} Room Booking
        </Typography>
      </Box>
    </Box>
  )
}
