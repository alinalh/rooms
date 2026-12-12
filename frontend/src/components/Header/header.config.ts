import { EventNoteOutlined, ListAltOutlined, SettingsOutlined } from '@mui/icons-material'
import type { NavItem } from './header.types'

export const NAV_ITEMS: NavItem[] = [
  { id: 'catalog', label: 'Каталог', to: '/catalog', icon: ListAltOutlined },
  { id: 'bookings', label: 'Брони', to: '/bookings', icon: EventNoteOutlined },
  { id: 'settings', label: 'Настройки', to: '/settings', icon: SettingsOutlined },
]