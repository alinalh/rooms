import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/auth'

// Пускает дальше только вошедших пользователей, запоминая, куда они шли
export function ProtectedRoute() {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}