import { IconButton, Tooltip } from '@mui/material'
import { DarkModeOutlined, LightModeOutlined } from '@mui/icons-material'
import { useThemeMode } from '@/theme'

export function ThemeToggleButton() {
  const { mode, toggle } = useThemeMode()
  const label = mode === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему'

  return (
    <Tooltip title={label}>
      <IconButton onClick={toggle} aria-label={label} color="inherit">
        {mode === 'light' ? <DarkModeOutlined /> : <LightModeOutlined />}
      </IconButton>
    </Tooltip>
  )
}
