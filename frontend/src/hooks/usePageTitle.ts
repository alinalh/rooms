import { useEffect } from 'react'

/** Меняет title вкладки и возвращает прежний при размонтировании. */
export function usePageTitle(title: string) {
  useEffect(() => {
    const previous = document.title
    document.title = `${title} · Room Booking`
    return () => {
      document.title = previous
    }
  }, [title])
}