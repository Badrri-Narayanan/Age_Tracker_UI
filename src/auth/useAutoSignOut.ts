import { useEffect } from 'react'
import { GlobalStore } from '../store/store'
import { expireSession } from './session'

// Browsers fire a longer timeout immediately, so long waits are split into steps of at most this.
const MAX_TIMEOUT_MS = 2 ** 31 - 1

// Signs the user out the moment their token expires, instead of waiting for the next request to fail.
export const useAutoSignOut = () => {
  const expiresAt = GlobalStore.useState((s) => s.session?.expiresAt)

  useEffect(() => {
    if (expiresAt === undefined) return

    let timer: ReturnType<typeof setTimeout> | undefined
    const check = () => {
      clearTimeout(timer)
      const remaining = expiresAt - Date.now()
      if (remaining <= 0) {
        expireSession()
        return
      }
      timer = setTimeout(check, Math.min(remaining, MAX_TIMEOUT_MS))
    }

    // Timers pause while a laptop sleeps, so check again whenever the tab comes back.
    const onVisible = () => {
      if (document.visibilityState === 'visible') check()
    }

    check()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', check)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', check)
    }
  }, [expiresAt])
}
