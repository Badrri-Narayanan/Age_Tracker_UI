import { Navigate, useLocation } from 'react-router-dom'
import { GlobalStore } from '../../store/store'

function RequireAuth({ children }: { children: JSX.Element }) {
  const session = GlobalStore.useState((s) => s.session)
  const location = useLocation()

  if (!session) {
    return <Navigate to='/login' replace state={{ from: location.pathname }} />
  }
  return children
}

export default RequireAuth
