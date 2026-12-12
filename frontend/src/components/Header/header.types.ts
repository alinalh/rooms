import { type SvgIconComponent } from "@mui/icons-material";

// Описание навигационной вкладки
export interface NavItem {
  id: string
  label: string
  to: string
  icon?: SvgIconComponent
}