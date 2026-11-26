import { House, LogOut, Settings } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import './CustomerPortalNav.css'

function CustomerPortalNav() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <nav className="customer-nav">
      <button className="customer-brand" type="button" onClick={() => navigate('/')} aria-label="CoNest home">
        <span className="brand-mark"><House aria-hidden="true" size={19} /></span>
        <span>CoNest</span>
      </button>
      <div className="customer-nav-actions">
        <button type="button" className="customer-profile" onClick={() => navigate('/homepage')}>
          <Settings aria-hidden="true" size={17} />
          <span>{user?.fullName || 'My Account'}</span>
        </button>
        <button type="button" className="customer-logout" onClick={handleLogout}>
          <LogOut aria-hidden="true" size={17} /> Logout
        </button>
      </div>
    </nav>
  )
}

export default CustomerPortalNav
