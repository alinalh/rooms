import { useState, type MouseEvent } from 'react'
import { Link as RouterLink, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Toolbar,
  Typography,
  BottomNavigation,
  BottomNavigationAction,
} from '@mui/material'
import {
  LogoutOutlined,
  SettingsOutlined,
} from '@mui/icons-material'
import { useAuth } from '@/context/auth'
import { ThemeToggleButton } from '@/components/ThemeToggleButton'
import { Logo } from '@/components/Logo'
import { getInitials } from './header.utils'
import { NAV_ITEMS } from './header.config'
import type { NavItem } from './header.types'

interface HeaderProps {
  navItems?: NavItem[]
}

export function Header({ navItems = NAV_ITEMS }: HeaderProps) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)

  const activeId = navItems.find((item) => location.pathname.startsWith(item.to))?.id

  const openMenu = (event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget)
  const closeMenu = () => setAnchorEl(null)

  const handleLogout = () => {
    closeMenu()
    logout()
    navigate('/login', { replace: true })
  }

  const handleSettings = () => {
    closeMenu()
    navigate('/settings')
  }

  return (
    <>
      <AppBar position="sticky">
        <Toolbar
          disableGutters
          sx={{
            width: '100%',
            maxWidth: 1200,
            mx: 'auto',
            px: { xs: 2, sm: 3 },
            minHeight: { xs: 60, sm: 68 },
            gap: 1,
          }}
        >
          <Box
            component={RouterLink}
            to="/catalog"
            sx={{ textDecoration: 'none', color: 'text.primary', display: 'flex' }}
          >
            <Logo withText={false} size={34} />
            <Typography
              sx={{
                ml: 1.25,
                fontWeight: 800,
                letterSpacing: '-0.03em',
                display: 'block',
                alignSelf: 'center',
              }}
            >
              Room Booking
            </Typography>
          </Box>

          <Stack
            component="nav"
            aria-label="Основная навигация"
            direction="row"
            spacing={0.5}
            sx={{ ml: 2, display: { xs: 'none', md: 'flex' } }}
          >
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <Button
                  key={item.id}
                  component={NavLink}
                  to={item.to}
                  startIcon={Icon ? <Icon /> : undefined}
                  sx={{
                    color: 'text.secondary',
                    px: 1.5,
                    '&.active': {
                      color: 'primary.main',
                      bgcolor: (theme) => `${theme.palette.primary.main}14`,
                    },
                  }}
                >
                  {item.label}
                </Button>
              )
            })}
          </Stack>

          <Box sx={{ flex: 1 }} />

          <ThemeToggleButton />

          <IconButton
            onClick={openMenu}
            aria-label="Меню пользователя"
            sx={{ p: 0.5 }}
          >
            <Avatar
              src={user?.avatarUrl}
              alt={user?.name ?? 'Пользователь'}
              sx={{
                width: 36,
                height: 36,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              {getInitials(user?.name)}
            </Avatar>
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={closeMenu}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <Box sx={{ px: 2, py: 1.25, minWidth: 220 }}>
              <Typography variant="subtitle2" noWrap>
                {user?.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {user?.email}
              </Typography>
            </Box>
            <Divider />
            <MenuItem onClick={handleSettings}>
              <SettingsOutlined fontSize="small" style={{ marginRight: 12 }} />
              Настройки
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <LogoutOutlined fontSize="small" style={{ marginRight: 12 }} />
              Выйти
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Paper
        component="nav"
        aria-label="Мобильная навигация"
        sx={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: (theme) => theme.zIndex.appBar,
          display: { xs: 'block', md: 'none' },
          borderTop: 1,
          borderColor: 'divider',
          borderRadius: 0,
          pb: 'env(safe-area-inset-bottom)',
        }}
      >
        <BottomNavigation
          showLabels
          value={activeId ?? false}
          onChange={(_event, value: string) => {
            const item = navItems.find((candidate) => candidate.id === value)
            if (item) navigate(item.to)
          }}
        >
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <BottomNavigationAction
                key={item.id}
                value={item.id}
                label={item.label}
                icon={Icon ? <Icon fontSize="small" /> : undefined}
              />
            )
          })}
        </BottomNavigation>
      </Paper>
    </>
  )
}
