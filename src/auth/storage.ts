export type Session = {
  token: string
  can: string
  username: string
  expiresAt: number
}

const STORAGE_KEY = 'ageTrackerSession'

export const readStoredSession = (): Session | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const session: Session = JSON.parse(raw)
    if (!session.token || !session.can || session.expiresAt <= Date.now()) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

export const writeStoredSession = (session: Session | null) => {
  if (session) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } else {
    localStorage.removeItem(STORAGE_KEY)
  }
}
