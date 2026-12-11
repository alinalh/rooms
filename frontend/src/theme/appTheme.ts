import { alpha, createTheme, type ThemeOptions } from '@mui/material/styles'

export type ThemeMode = 'light' | 'dark'

const fontFamily = [
  'Inter',
  'Segoe UI',
  'system-ui',
  '-apple-system',
  'Roboto',
  'sans-serif',
].join(',')

const lightPalette = {
  primary: { main: '#4f46e5', light: '#818cf8', dark: '#4338ca', contrastText: '#ffffff' },
  secondary: { main: '#0ea5e9', light: '#38bdf8', dark: '#0284c7', contrastText: '#ffffff' },
  success: { main: '#16a34a' },
  warning: { main: '#d97706' },
  error: { main: '#dc2626' },
  background: { default: '#f5f6fb', paper: '#ffffff' },
  text: { primary: '#0f172a', secondary: '#5b6577' },
  divider: 'rgba(15, 23, 42, 0.08)',
}

const darkPalette = {
  primary: { main: '#818cf8', light: '#a5b4fc', dark: '#6366f1', contrastText: '#0b1120' },
  secondary: { main: '#38bdf8', light: '#7dd3fc', dark: '#0ea5e9', contrastText: '#0b1120' },
  success: { main: '#4ade80' },
  warning: { main: '#fbbf24' },
  error: { main: '#f87171' },
  background: { default: '#0b1120', paper: '#111a2e' },
  text: { primary: '#e6e9f2', secondary: '#9aa4b8' },
  divider: 'rgba(255, 255, 255, 0.08)',
}

const components: ThemeOptions['components'] = {
  MuiCssBaseline: {
    styleOverrides: {
      body: {
        minWidth: 320,
        minHeight: '100dvh',
      },
      '::selection': {
        backgroundColor: alpha('#4f46e5', 0.2),
      },
    },
  },
  MuiButton: {
    defaultProps: { disableElevation: true },
    styleOverrides: {
      root: { borderRadius: 10, minHeight: 40, paddingInline: 18 },
    },
  },
  MuiIconButton: {
    styleOverrides: {
      root: { borderRadius: 10 },
    },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: 10,
        backgroundColor:
          theme.palette.mode === 'light' ? 'rgba(255, 255, 255, 0.72)' : 'rgba(17, 26, 46, 0.65)',
      }),
    },
  },
  MuiPaper: {
    defaultProps: { elevation: 0 },
    styleOverrides: {
      root: { backgroundImage: 'none' },
    },
  },
  MuiCard: {
    defaultProps: { elevation: 0 },
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: 18,
        border: `1px solid ${theme.palette.divider}`,
      }),
    },
  },
  MuiDialog: {
    styleOverrides: {
      paper: { borderRadius: 18 },
    },
  },
  MuiMenu: {
    styleOverrides: {
      paper: { borderRadius: 14, marginTop: 6 },
    },
  },
  MuiChip: {
    styleOverrides: {
      root: { borderRadius: 8, fontWeight: 500 },
    },
  },
  MuiAppBar: {
    defaultProps: { elevation: 0, color: 'transparent' },
    styleOverrides: {
      root: ({ theme }) => ({
        backgroundImage: 'none',
        backgroundColor: alpha(theme.palette.background.paper, 0.82),
        borderBottom: `1px solid ${theme.palette.divider}`,
        backdropFilter: 'blur(14px)',
      }),
    },
  },
  MuiTooltip: {
    defaultProps: { arrow: true },
  },
  MuiTableHead: {
    styleOverrides: {
      root: ({ theme }) => ({
        backgroundColor: alpha(theme.palette.primary.main, 0.05),
      }),
    },
  },
  MuiTableCell: {
    styleOverrides: {
      head: { fontWeight: 600 },
    },
  },
  MuiBottomNavigation: {
    styleOverrides: {
      root: ({ theme }) => ({
        backgroundColor: theme.palette.background.paper,
        borderTop: `1px solid ${theme.palette.divider}`,
        height: 64,
      }),
    },
  },
  MuiToggleButton: {
    styleOverrides: {
      root: { borderRadius: 10, textTransform: 'none', fontWeight: 600 },
    },
  },
}

export function createAppTheme(mode: ThemeMode) {
  return createTheme({
    palette: {
      mode,
      ...(mode === 'light' ? lightPalette : darkPalette),
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily,
      h1: { fontSize: '2rem', fontWeight: 700, letterSpacing: '-0.02em' },
      h2: { fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.01em' },
      h3: { fontSize: '1.2rem', fontWeight: 650 },
      h4: { fontSize: '1.05rem', fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
      body2: { lineHeight: 1.6 },
    },
    components,
  })
}
