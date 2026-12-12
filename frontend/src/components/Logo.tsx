import { Box, Stack, Typography } from '@mui/material'
import { MeetingRoomOutlined } from '@mui/icons-material'

interface LogoProps {
  size?: number
  withText?: boolean
}

export function Logo({ size = 38, withText = true }: LogoProps) {
  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
      <Box
        sx={{
          width: size,
          height: size,
          borderRadius: '12px',
          display: 'grid',
          placeItems: 'center',
          color: '#fff',
          background: 'linear-gradient(135deg, #6366f1 0%, #0ea5e9 100%)',
          boxShadow: '0 8px 20px rgba(79, 70, 229, 0.28)',
          flexShrink: 0,
        }}
      >
        <MeetingRoomOutlined sx={{ fontSize: size * 0.55 }} />
      </Box>
      {withText && (
        <Typography
          component="span"
          sx={{ fontWeight: 800, letterSpacing: '-0.03em', fontSize: 18, color: 'inherit' }}
        >
          Room Booking
        </Typography>
      )}
    </Stack>
  )
}
