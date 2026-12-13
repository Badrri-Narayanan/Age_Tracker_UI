import { GlobalStore } from '../store/store'
import { Session, writeStoredSession } from './storage'

export type { Session } from './storage'

export const saveSession = (session: Session) => {
  writeStoredSession(session)
  GlobalStore.update((state) => {
    state.session = session
    state.sessionExpired = false
  })
}

const endSession = (expired: boolean) => {
  writeStoredSession(null)
  GlobalStore.update((state) => {
    state.session = null
    state.sessionExpired = expired
  })
}

export const clearSession = () => endSession(false)

export const expireSession = () => endSession(true)
