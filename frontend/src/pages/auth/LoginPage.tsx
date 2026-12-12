import { useState, type FormEvent } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import {
  MailOutlineOutlined,
  VisibilityOffOutlined,
  VisibilityOutlined,
} from '@mui/icons-material'
import { useAuth } from '@/context/auth'
import { getErrorMessage } from '@/api/errors'
import { usePageTitle } from '@/hooks/usePageTitle'
import { AuthLayout } from './AuthLayout'
import { hasErrors, validateLogin, type FieldErrors } from './validation'
import { redirectTarget } from '@/router/redirect'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  usePageTitle('Вход')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const redirectTo = redirectTarget(location.state)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError(null)

    const nextErrors = validateLogin({ email, password })
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) return

    setSubmitting(true)
    try {
      await login({ email: email.trim(), password })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setFormError(getErrorMessage(error, 'Не удалось войти'))
    } finally {
      setSubmitting(false)
    }
  }

  function fillDemoCredentials() {
    setEmail('demo@rooms.local')
    setPassword('demo1234')
    setErrors({})
    setFormError(null)
  }

  return (
    <AuthLayout>
      <Paper
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          border: 1,
          borderColor: 'divider',
          borderRadius: 4,
          boxShadow: '0 30px 70px -40px rgba(15, 23, 42, 0.45)',
        }}
      >
        <Stack spacing={2.5}>
          <Box>
            <Typography variant="h2" sx={{ fontSize: { xs: '1.6rem', sm: '1.9rem' }, mb: 0.75 }}>
              Вход в систему
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Войдите, чтобы бронировать аудитории и видеть расписание.
            </Typography>
          </Box>

          <Alert severity="info" sx={{ borderRadius: 2.5 }}>
            Демо-доступ: <strong>demo@rooms.local</strong> / <strong>demo1234</strong>
          </Alert>

          {formError && <Alert severity="error">{formError}</Alert>}

          <Box component="form" noValidate onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <TextField
                label="Email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setErrors((prev) => ({ ...prev, email: undefined }))
                }}
                error={Boolean(errors.email)}
                helperText={errors.email}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <MailOutlineOutlined fontSize="small" sx={{ color: 'text.secondary' }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <TextField
                label="Пароль"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  setErrors((prev) => ({ ...prev, password: undefined }))
                }}
                error={Boolean(errors.password)}
                helperText={errors.password}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          edge="end"
                          onClick={() => setShowPassword((value) => !value)}
                          aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                        >
                          {showPassword ? (
                            <VisibilityOffOutlined fontSize="small" />
                          ) : (
                            <VisibilityOutlined fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <Button type="submit" variant="contained" size="large" fullWidth disabled={submitting}>
                {submitting ? <CircularProgress size={22} color="inherit" /> : 'Войти'}
              </Button>

              <Button type="button" variant="text" onClick={fillDemoCredentials} disabled={submitting}>
                Подставить демо-данные
              </Button>
            </Stack>
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            Нет аккаунта?{' '}
            <Link component={RouterLink} to="/register" underline="hover" sx={{ fontWeight: 600 }}>
              Зарегистрироваться
            </Link>
          </Typography>
        </Stack>
      </Paper>
    </AuthLayout>
  )
}
