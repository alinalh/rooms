import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/auth'
import { redirectTarget } from './redirect'

// Не даёт открыть вход и регистрацию, если пользователь уже вошёл
export function PublicOnlyRoute() {
  const { user } = useAuth()
  const location = useLocation()

  if (user) {
    // Если пользователя перебросило с защищённой страницы, возвращаем именно туда
    return <Navigate to={redirectTarget(location.state)} replace />
  }

  return <Outlet />
}
