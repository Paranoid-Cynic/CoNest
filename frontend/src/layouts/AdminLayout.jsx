import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  MessageSquareWarning,
  Settings,
  Star,
  UsersRound,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import './AdminLayout.css'

const adminSections = [
  { label: 'Dashboard', path: 'dashboard', Icon: LayoutDashboard },
  { label: 'Users', path: 'users', Icon: UsersRound },
  { label: 'Workers', path: 'workers', Icon: BriefcaseBusiness },
  { label: 'Bookings', path: 'bookings', Icon: CalendarDays },
  { label: 'Reviews', path: 'reviews', Icon: Star },
  { label: 'Complaints', path: 'complaints', Icon: MessageSquareWarning },
  { label: 'Notifications', path: 'notifications', Icon: Bell },
  { label: 'Settings', path: 'settings', Icon: Settings },
]

function AdminLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const [openPath, setOpenPath] = useState(null)
  const menuButtonRef = useRef(null)
  const closeButtonRef = useRef(null)
  const navigationRef = useRef(null)
  const basePath = pathname.startsWith('/admin') ? '/admin' : '/society-admin'
  const menuOpen = openPath === pathname

  useEffect(() => {
    if (!menuOpen) return undefined

    const previousOverflow = document.body.style.overflow
    const menuButton = menuButtonRef.current
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenPath(null)
        return
      }

      if (event.key !== 'Tab') return

      const focusableElements = navigationRef.current?.querySelectorAll(
        'button:not([disabled]), a[href]',
      )
      if (!focusableElements?.length) return

      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      menuButton?.focus()
    }
  }, [menuOpen])

  const handleLogout = () => {
    logout()
    navigate('/AdminLogin', { replace: true })
  }

  return (
    <div className="admin-portal-shell">
      <header className="admin-portal-header">
        <div className="admin-portal-header-inner content-width">
          <div className="admin-portal-brand-group">
            <button
              ref={menuButtonRef}
              className="admin-donut-toggle"
              type="button"
              aria-label={menuOpen ? 'Close admin navigation' : 'Open admin navigation'}
              aria-expanded={menuOpen}
              aria-controls="admin-navigation-panel"
              onClick={() => setOpenPath(menuOpen ? null : pathname)}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M4.5 7.5h15M4.5 12h15M4.5 16.5h15" strokeLinecap="round" />
              </svg>
            </button>
            <Link className="portal-brand" to="/">
              <span className="portal-brand-mark">C</span>
              <span>CoNest <small>Society Admin Portal</small></span>
            </Link>
          </div>
          {user && (
            <div className="admin-portal-account">
              <span className="portal-account-name">{user.fullName}</span>
              <button className="portal-logout" type="button" onClick={handleLogout}>
                <LogOut size={16} aria-hidden="true" />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <button
        className={`admin-navigation-overlay${menuOpen ? ' is-visible' : ''}`}
        type="button"
        aria-label="Close admin navigation"
        aria-hidden={!menuOpen}
        tabIndex={menuOpen ? 0 : -1}
        onClick={() => setOpenPath(null)}
      />
      <aside
        ref={navigationRef}
        id="admin-navigation-panel"
        className={`admin-navigation-panel${menuOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-label="Admin navigation"
        aria-modal={menuOpen ? 'true' : undefined}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="admin-navigation-heading">
          <div>
            <span className="admin-navigation-eyebrow">CoNest</span>
            <h2>Admin portal</h2>
          </div>
          <button
            ref={closeButtonRef}
            className="admin-navigation-close"
            type="button"
            aria-label="Close admin navigation"
            onClick={() => setOpenPath(null)}
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <nav className="admin-navigation-links" aria-label="Admin pages">
          {adminSections.map(({ label, path, Icon }) => (
            <NavLink
              key={path}
              to={`${basePath}/${path}`}
              end
              className={({ isActive }) =>
                `admin-navigation-link${isActive ? ' is-active' : ''}`
              }
              onClick={() => setOpenPath(null)}
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="admin-portal-main">
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout
