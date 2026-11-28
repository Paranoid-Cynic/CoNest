import { useCallback, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, LogOut, Menu, MessageCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import WorkerSidebar from '../components/worker/WorkerSidebar.jsx'
import CountBadge from '../components/common/CountBadge.jsx'
import { usePortalCounts } from '../context/usePortalCounts.js'
import './WorkerLayout.css'

function WorkerLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const { counts } = usePortalCounts()
  const [openPath, setOpenPath] = useState(null)
  const menuButtonRef = useRef(null)
  const menuOpen = openPath === pathname

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const closeMenu = useCallback(() => setOpenPath(null), [])

  return (
    <div className="worker-layout-shell">
      <header className="worker-layout-header">
        <div className="worker-layout-header-inner content-width">
          <div className="worker-layout-brand-group">
            <button
              ref={menuButtonRef}
              className="worker-menu-toggle"
              type="button"
              aria-label={menuOpen ? 'Close worker navigation' : 'Open worker navigation'}
              aria-expanded={menuOpen}
              aria-controls="worker-navigation-panel"
              onClick={() => setOpenPath(menuOpen ? null : pathname)}
            >
              <Menu size={21} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <Link className="portal-brand" to="/">
              <span className="portal-brand-mark">C</span>
              <span>CoNest <small>Worker Portal</small></span>
            </Link>
          </div>
          {user && (
            <div className="worker-layout-account">
              <Link
                className="portal-header-icon"
                to="/worker/messages"
                aria-label={`Messages${counts.unreadMessages ? `, ${counts.unreadMessages} unread` : ''}`}
                title="Messages"
              >
                <MessageCircle size={19} aria-hidden="true" />
                <CountBadge count={counts.unreadMessages} className="count-badge--nav" />
              </Link>
              <Link
                className="portal-header-icon"
                to="/worker/notifications"
                aria-label={`Notifications${counts.unreadNotifications ? `, ${counts.unreadNotifications} unread` : ''}`}
                title="Notifications"
              >
                <Bell size={19} aria-hidden="true" />
                <CountBadge count={counts.unreadNotifications} className="count-badge--nav" />
              </Link>
              <button className="portal-logout" type="button" onClick={handleLogout}>
                <LogOut size={16} aria-hidden="true" />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <WorkerSidebar
        isOpen={menuOpen}
        onClose={closeMenu}
        returnFocusRef={menuButtonRef}
      />
      <Outlet />
    </div>
  )
}

export default WorkerLayout
