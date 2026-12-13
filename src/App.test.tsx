import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { GlobalStore } from './store/store'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

afterEach(() => {
  GlobalStore.update((s) => {
    s.session = null
  })
})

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
