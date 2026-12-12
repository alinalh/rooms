import { useNavigate } from 'react-router-dom'
import { RoomsTable } from '@/components/RoomsTable'
import { usePageTitle } from '@/hooks/usePageTitle'

//Временная обёртка 
export function CatalogPage() {
  const navigate = useNavigate()
  usePageTitle('Каталог аудиторий')

  return (
    <RoomsTable onBook={(room) => navigate(`/bookings?room=${room.id}`)} />
  )
}
