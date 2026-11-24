import PortalLayout from './PortalLayout.jsx'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function WorkerLayout() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <PortalLayout
      title="Worker Portal"
      links={[
        { label: 'Dashboard', to: '/worker/dashboard' },
        { label: 'My profile', to: '/worker/profile' },
        { label: 'Account settings', to: '/worker/settings' },
      ]}
      user={user}
      onLogout={handleLogout}
    />
  )
}

export default WorkerLayout
