import { Store } from 'pullstate'
import { readStoredSession, Session } from '../auth/storage'

type GlobalState = {
  isDrawerOpen: boolean
  isDataFetching: boolean
  session: Session | null
}

export const GlobalStore = new Store<GlobalState>({
  isDrawerOpen: false,
  isDataFetching: false,
  session: readStoredSession(),
})
