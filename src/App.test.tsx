import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { saveSession } from './auth/session'
import { GlobalStore } from './store/store'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

afterEach(() => {
  jest.useRealTimers()
  GlobalStore.update((s) => {
    s.session = null
    s.sessionExpired = false
  })
})

const signInFor = (ms: number) =>
  saveSession({ token: 't', can: '1234567890', username: 'alice', expiresAt: Date.now() + ms })

test('sends signed-out visitors to the sign-in page', () => {
  renderAt('/home')
  expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument()
})

test('shows the registration form', () => {
  renderAt('/register')
  expect(screen.getByRole('heading', { name: /create an account/i })).toBeInTheDocument()
  expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument()
})

test('shows the signed-in user and their CAN', () => {
  global.fetch = jest.fn(() => new Promise(() => undefined)) as jest.Mock
  GlobalStore.update((s) => {
    s.session = { token: 't', can: '1234567890', username: 'alice', expiresAt: Date.now() + 60000 }
  })
  renderAt('/home')
  expect(screen.getByText(/alice · CAN 1234567890/)).toBeInTheDocument()
  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('/customers/1234567890/people'),
    expect.objectContaining({ headers: expect.objectContaining({ Authorization: 'Bearer t' }) }),
  )
})

test('signs the user out the moment the token expires', () => {
  jest.useFakeTimers()
  global.fetch = jest.fn(() => new Promise(() => undefined)) as jest.Mock
  signInFor(60_000)
  renderAt('/home')

  act(() => {
    jest.advanceTimersByTime(59_000)
  })
  expect(screen.getByText(/alice · CAN 1234567890/)).toBeInTheDocument()

  act(() => {
    jest.advanceTimersByTime(1_000)
  })
  expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument()
  expect(screen.getByText(/your session expired/i)).toBeInTheDocument()
  expect(localStorage.getItem('ageTrackerSession')).toBeNull()
})

test('signs out an expired session when the tab regains focus', () => {
  jest.useFakeTimers()
  global.fetch = jest.fn(() => new Promise(() => undefined)) as jest.Mock
  signInFor(60_000)
  renderAt('/home')

  // Moves the clock without running timers, as when a laptop wakes from sleep.
  jest.setSystemTime(Date.now() + 120_000)
  act(() => {
    fireEvent.focus(window)
  })
  expect(screen.getByText(/your session expired/i)).toBeInTheDocument()
})

test('signing out does not say the session expired', () => {
  global.fetch = jest.fn(() => new Promise(() => undefined)) as jest.Mock
  signInFor(60_000)
  renderAt('/home')

  fireEvent.click(screen.getByRole('button', { name: /sign out/i }))
  expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument()
  expect(screen.queryByText(/your session expired/i)).not.toBeInTheDocument()
})

test('a rejected token signs the user out with the expiry message', async () => {
  global.fetch = jest.fn(() =>
    Promise.resolve({ ok: false, status: 401, statusText: 'Unauthorized', json: () => Promise.resolve({ error: 'invalid or expired token' }) }),
  ) as jest.Mock
  signInFor(60_000)
  renderAt('/home')

  expect(await screen.findByText(/your session expired/i)).toBeInTheDocument()
})
