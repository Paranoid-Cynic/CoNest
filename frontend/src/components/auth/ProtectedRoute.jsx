import { Navigate, Outlet } from 'react-router-dom'
import { ADMIN_EMAIL } from '../../constants/auth.js'
import { useAuth } from '../../context/AuthContext.jsx'

function ProtectedRoute({ roles }) {
  const { isAuthReady, isAuthenticated, user } = useAuth()
  const adminRoute = roles?.includes('admin')

  if (!isAuthReady) {
    return <main className="auth-page"><p role="status">Verifying your CoNest session...</p></main>
  }
  if (!isAuthenticated) return <Navigate replace to={adminRoute ? '/AdminLogin' : '/login'} />
  if (['suspended', 'rejected'].includes(user?.accountStatus)) {
    return <Navigate replace to={adminRoute ? '/AdminLogin' : '/login'} />
  }
  if (adminRoute && (user?.role !== 'admin' || user.email?.trim().toLowerCase() !== ADMIN_EMAIL)) {
    const destination = user?.role === 'worker'
      ? '/worker/dashboard'
      : user?.role === 'customer'
        ? '/homepage'
        : '/'
    return <Navigate replace to={destination} />
  }
  if (roles && !roles.includes(user?.role)) return <Navigate replace to="/" />
  return <Outlet />
}

export default ProtectedRoute
