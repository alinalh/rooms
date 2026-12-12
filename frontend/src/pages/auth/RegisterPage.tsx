import { useState, type FormEvent } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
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
  PersonOutlineOutlined,
  VisibilityOffOutlined,
  VisibilityOutlined,
} from '@mui/icons-material'
import { useAuth } from '@/context/auth'
import { getErrorMessage } from '@/api/errors'
import { usePageTitle } from '@/hooks/usePageTitle'
import { AuthLayout } from './AuthLayout'
import { hasErrors, validateRegister, type FieldErrors } from './validation'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  usePageTitle('Регистрация')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError(null)

    const nextErrors = validateRegister({ name, email, password, confirm })
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) return

    setSubmitting(true)
    try {
      await register({ name: name.trim(), email: email.trim(), password })
      navigate('/catalog', { replace: true })
    } catch (error) {
      setFormError(getErrorMessage(error, 'Не удалось зарегистрироваться'))
    } finally {
      setSubmitting(false)
    }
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
              Создать аккаунт
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Займёт меньше минуты - и можно бронировать аудитории.
            </Typography>
          </Box>

          {formError && <Alert severity="error">{formError}</Alert>}

          <Box component="form" noValidate onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <TextField
                label="Имя и фамилия"
                autoComplete="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setErrors((prev) => ({ ...prev, name: undefined }))
                }}
                error={Boolean(errors.name)}
                helperText={errors.name}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutlineOutlined fontSize="small" sx={{ color: 'text.secondary' }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />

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
                autoComplete="new-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  setErrors((prev) => ({ ...prev, password: undefined }))
                }}
                error={Boolean(errors.password)}
                helperText={errors.password ?? 'Минимум 8 символов'}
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

              <TextField
                label="Повторите пароль"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => {
                  setConfirm(event.target.value)
                  setErrors((prev) => ({ ...prev, confirm: undefined }))
                }}
                error={Boolean(errors.confirm)}
                helperText={errors.confirm}
              />

              <Button type="submit" variant="contained" size="large" fullWidth disabled={submitting}>
                {submitting ? <CircularProgress size={22} color="inherit" /> : 'Зарегистрироваться'}
              </Button>
            </Stack>
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            Уже есть аккаунт?{' '}
            <Link component={RouterLink} to="/login" underline="hover" sx={{ fontWeight: 600 }}>
              Войти
            </Link>
          </Typography>
        </Stack>
      </Paper>
    </AuthLayout>
  )
}
