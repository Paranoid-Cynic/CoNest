import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Bell,
  CalendarDays,
  Heart,
  House,
  LogOut,
  Menu,
  MessageCircle,
  Settings,
  Star,
  UserRound,
  X,
} from 'lucide-react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import CountBadge from '../common/CountBadge.jsx'
import { usePortalCounts } from '../../context/usePortalCounts.js'
import './CustomerPortalNav.css'

const customerPages = [
  { label: 'Home', path: '/homepage', Icon: House },
  { label: 'My Bookings', path: '/my-bookings', Icon: CalendarDays },
  { label: 'Saved Professionals', path: '/saved', Icon: Heart },
  { label: 'Messages', path: '/messages', Icon: MessageCircle },
  { label: 'Notifications', path: '/notifications', Icon: Bell },
  { label: 'My Reviews', path: '/my-reviews', Icon: Star },
  { label: 'My Profile', path: '/profile', Icon: UserRound },
  { label: 'Settings', path: '/settings', Icon: Settings },
]

function CustomerPortalNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { logout } = useAuth()
  const { counts } = usePortalCounts()
  const [openPath, setOpenPath] = useState(null)
  const isMenuOpen = openPath === pathname
  const menuButtonRef = useRef(null)
  const closeButtonRef = useRef(null)
  const panelRef = useRef(null)

  const closeMenu = useCallback(() => setOpenPath(null), [])

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  useEffect(() => {
    if (!isMenuOpen) return undefined

    const previousOverflow = document.body.style.overflow
    const returnFocusElement = menuButtonRef.current
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeMenu()
        return
      }

      if (event.key !== 'Tab') return

      const focusableElements = panelRef.current?.querySelectorAll('button:not([disabled]), a[href]')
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
      returnFocusElement?.focus()
    }
  }, [closeMenu, isMenuOpen])

  return (
    <>
      <nav className="customer-nav">
        <div className="customer-brand-group">
          <button
            ref={menuButtonRef}
            className="customer-menu-toggle"
            type="button"
            aria-label={isMenuOpen ? 'Close user navigation' : 'Open user navigation'}
            aria-expanded={isMenuOpen}
            aria-controls="customer-navigation-panel"
            onClick={() => setOpenPath(isMenuOpen ? null : pathname)}
          >
            <Menu size={21} strokeWidth={1.8} aria-hidden="true" />
          </button>
          <button className="customer-brand" type="button" onClick={() => navigate('/')} aria-label="CoNest home">
            <span className="brand-mark"><House aria-hidden="true" size={19} /></span>
            <span>CoNest</span>
          </button>
        </div>
        <div className="customer-nav-actions">
          <NavLink
            className="portal-header-icon"
            to="/messages"
            aria-label={`Messages${counts.unreadMessages ? `, ${counts.unreadMessages} unread` : ''}`}
            title="Messages"
          >
            <MessageCircle size={19} aria-hidden="true" />
            <CountBadge count={counts.unreadMessages} className="count-badge--nav" />
          </NavLink>
          <NavLink
            className="portal-header-icon"
            to="/notifications"
            aria-label={`Notifications${counts.unreadNotifications ? `, ${counts.unreadNotifications} unread` : ''}`}
            title="Notifications"
          >
            <Bell size={19} aria-hidden="true" />
            <CountBadge count={counts.unreadNotifications} className="count-badge--nav" />
          </NavLink>
          <button type="button" className="customer-logout" onClick={handleLogout}>
            <LogOut aria-hidden="true" size={17} /> <span>Logout</span>
          </button>
        </div>
      </nav>

      <button
        className={`customer-sidebar-overlay${isMenuOpen ? ' is-visible' : ''}`}
        type="button"
        aria-label="Close user navigation"
        aria-hidden={!isMenuOpen}
        tabIndex={isMenuOpen ? 0 : -1}
        onClick={closeMenu}
      />
      <aside
        ref={panelRef}
        id="customer-navigation-panel"
        className={`customer-sidebar${isMenuOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-label="User navigation"
        aria-modal={isMenuOpen ? 'true' : undefined}
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
      >
        <div className="customer-sidebar-heading">
          <div>
            <span className="customer-sidebar-eyebrow">CoNest</span>
            <h2>User portal</h2>
          </div>
          <button
            ref={closeButtonRef}
            className="customer-sidebar-close"
            type="button"
            aria-label="Close user navigation"
            onClick={closeMenu}
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <nav className="customer-sidebar-links" aria-label="User pages">
          {customerPages.map(({ label, path, Icon }) => {
            const count = path === '/messages'
              ? counts.unreadMessages
              : path === '/notifications'
                ? counts.unreadNotifications
                : 0
            return (
              <NavLink
                key={path}
                to={path}
                end={path !== '/homepage'}
                className={({ isActive }) => `customer-sidebar-link${isActive ? ' is-active' : ''}`}
                onClick={closeMenu}
              >
                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                <span className="customer-sidebar-link-label">{label}</span>
                <CountBadge count={count} />
              </NavLink>
            )
          })}
        </nav>
      </aside>
    </>
  )
}

export default CustomerPortalNav
