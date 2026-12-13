import { GlobalStore } from '../store/store'
import { Session, writeStoredSession } from './storage'

export type { Session } from './storage'

export const saveSession = (session: Session) => {
  writeStoredSession(session)
  GlobalStore.update((state) => {
    state.session = session
  })
}

export const clearSession = () => {
  writeStoredSession(null)
  GlobalStore.update((state) => {
    state.session = null
  })
}
