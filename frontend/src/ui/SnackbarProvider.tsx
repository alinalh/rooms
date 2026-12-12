import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { Alert, Snackbar } from '@mui/material'

type SnackSeverity = 'success' | 'info' | 'warning' | 'error'

interface SnackItem {
  id: number
  message: string
  severity: SnackSeverity
}

interface SnackbarContextValue {
  show(message: string, severity?: SnackSeverity): void
}

const SnackbarContext = createContext<SnackbarContextValue | null>(null)

let nextId = 1

export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<SnackItem[]>([])

  const show = useCallback((message: string, severity: SnackSeverity = 'success') => {
    setQueue((prev) => [...prev, { id: nextId++, message, severity }])
  }, [])

  const closeCurrent = useCallback(() => {
    setQueue((prev) => prev.slice(1))
  }, [])

  const current = queue[0]

  const value = useMemo<SnackbarContextValue>(() => ({ show }), [show])

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      <Snackbar
        key={current?.id}
        open={Boolean(current)}
        autoHideDuration={4000}
        onClose={closeCurrent}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 84, md: 24 } }}
      >
        <Alert
          severity={current?.severity ?? 'success'}
          variant="filled"
          onClose={closeCurrent}
          sx={{ width: '100%', borderRadius: 2.5, boxShadow: 6 }}
        >
          {current?.message}
        </Alert>
      </Snackbar>
    </SnackbarContext.Provider>
  )
}

export function useSnackbar() {
  const ctx = useContext(SnackbarContext)
  if (!ctx) throw new Error('useSnackbar must be used within <SnackbarProvider>')
  return ctx
}
