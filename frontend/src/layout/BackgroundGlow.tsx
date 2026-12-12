import { Box } from '@mui/material'
import { alpha } from '@mui/material/styles'

export function BackgroundGlow() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        pointerEvents: 'none',
        background: (theme) => {
          const primary = alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.22 : 0.12)
          const secondary = alpha(theme.palette.secondary.main, theme.palette.mode === 'dark' ? 0.16 : 0.1)
          return [
            `radial-gradient(48rem 48rem at 6% -8%, ${primary} 0%, transparent 60%)`,
            `radial-gradient(40rem 40rem at 104% 4%, ${secondary} 0%, transparent 55%)`,
          ].join(', ')
        },
      }}
    />
  )
}
