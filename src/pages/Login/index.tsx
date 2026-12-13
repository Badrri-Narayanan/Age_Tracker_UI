import { Alert, Box, Button, Link, Stack, TextField, Typography } from '@mui/material'
import React, { useState } from 'react'
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ApiError, login, register } from '../../api'
import { saveSession } from '../../auth/session'
import { GlobalStore } from '../../store/store'
import './styles.css'

type Props = {
  mode: 'login' | 'register'
}

const setLoading = (status: boolean) => {
  GlobalStore.update((state) => {
    state.isDataFetching = status
  })
}

function Login({ mode }: Props) {
  const isRegister = mode === 'register'
  const session = GlobalStore.useState((s) => s.session)
  const sessionExpired = GlobalStore.useState((s) => s.sessionExpired)
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  if (session) {
    const from = (location.state as { from?: string } | null)?.from || '/home'
    return <Navigate to={from} replace />
  }

  const passwordsMismatch = isRegister && confirmPassword !== '' && password !== confirmPassword
  const canSubmit =
    username.trim().length >= 3 &&
    password.length >= 8 &&
    (!isRegister || password === confirmPassword)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isRegister) {
        await register(username, password)
      }
      const resp = await login(username, password)
      saveSession({
        token: resp.access_token,
        can: resp.can,
        username: resp.username,
        expiresAt: Date.now() + resp.expires_in * 1000,
      })
      navigate('/home', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to reach the server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='auth-page'>
      <Box component='form' onSubmit={handleSubmit} noValidate className='auth-form'>
        <Typography variant='h5' component='h1'>
          {isRegister ? 'Create an account' : 'Sign in'}
        </Typography>
        <Stack spacing={2}>
          {error && <Alert severity='error'>{error}</Alert>}
          {!error && sessionExpired && (
            <Alert severity='info'>Your session expired. Please sign in again.</Alert>
          )}
          <TextField
            label='Username'
            autoComplete='username'
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            helperText={isRegister ? '3-50 letters, digits, ".", "_" or "-"' : undefined}
          />
          <TextField
            label='Password'
            type='password'
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            helperText={isRegister ? 'At least 8 characters' : undefined}
          />
          {isRegister && (
            <TextField
              label='Confirm password'
              type='password'
              autoComplete='new-password'
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={passwordsMismatch}
              helperText={passwordsMismatch ? 'Passwords do not match' : undefined}
            />
          )}
          <Button type='submit' variant='contained' disabled={!canSubmit}>
            {isRegister ? 'Register' : 'Sign in'}
          </Button>
          <Typography variant='body2'>
            {isRegister ? 'Already have an account? ' : 'New here? '}
            <Link component={RouterLink} to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'Sign in' : 'Create an account'}
            </Link>
          </Typography>
        </Stack>
      </Box>
    </div>
  )
}

export default Login
