import PortalLayout from './PortalLayout.jsx'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function AdminLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const dashboardPath = pathname.startsWith('/admin') ? '/admin/dashboard' : '/society-admin/dashboard'

  const handleLogout = () => {
    logout()
    navigate('/AdminLogin', { replace: true })
  }

  return (
    <PortalLayout
      title="Society Admin Portal"
      links={[{ label: 'Dashboard', to: dashboardPath }]}
      user={user}
      onLogout={handleLogout}
    />
  )
}

export default AdminLayout
