import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

function ProtectedRoute({ roles }) {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) return <Navigate replace to="/login" />
  if (roles && !roles.includes(user?.role)) return <Navigate replace to="/" />
  return <Outlet />
}

export default ProtectedRoute
