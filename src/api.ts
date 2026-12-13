import { expireSession, Session } from './auth/session'
import { API_BASE_URL } from './config'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const readError = async (resp: Response) => {
  try {
    const body = await resp.json()
    return body.error || resp.statusText
  } catch {
    return resp.statusText
  }
}

const request = async <T>(path: string, init: RequestInit, token?: string): Promise<T> => {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  const resp = await fetch(`${API_BASE_URL}${path}`, { ...init, headers })
  if (resp.status === 401 && token) {
    // The token expired or was rejected, so send the user back to the login page.
    expireSession()
  }
  if (!resp.ok) {
    throw new ApiError(resp.status, await readError(resp))
  }
  return resp.json()
}

export type LoginResponse = {
  access_token: string
  token_type: string
  expires_in: number
  can: string
  username: string
}

export type PersonResponse = {
  id: number
  name: string
  date_of_birth: string
  age: { years: number; months: number; days: number }
}

export const register = (username: string, password: string) =>
  request<{ can: string; username: string }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })

export const login = (username: string, password: string) =>
  request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })

export const listPeople = (session: Session) =>
  request<PersonResponse[]>(`/customers/${session.can}/people`, { method: 'GET' }, session.token)

export const addPerson = (session: Session, name: string, dateOfBirth: string) =>
  request<{ id: number }>(
    `/customers/${session.can}/people`,
    { method: 'POST', body: JSON.stringify({ name, 'date_of_birth': dateOfBirth }) },
    session.token,
  )
