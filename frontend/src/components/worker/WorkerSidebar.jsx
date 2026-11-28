import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  MessageCircle,
  Settings,
  Star,
  UserRound,
  X,
} from 'lucide-react'
import './WorkerSidebar.css'
import CountBadge from '../common/CountBadge.jsx'
import { usePortalCounts } from '../../context/usePortalCounts.js'

const workerPages = [
  { label: 'Dashboard', path: 'dashboard', Icon: LayoutDashboard },
  { label: 'Profile', path: 'profile', Icon: UserRound },
  { label: 'Requests', path: 'requests', Icon: ClipboardList },
  { label: 'Messages', path: 'messages', Icon: MessageCircle },
  { label: 'Bookings', path: 'bookings', Icon: BriefcaseBusiness },
  { label: 'Calendar', path: 'calendar', Icon: CalendarDays },
  { label: 'Reviews', path: 'reviews', Icon: Star },
  { label: 'Notifications', path: 'notifications', Icon: Bell },
  { label: 'Settings', path: 'settings', Icon: Settings },
]

function WorkerSidebar({ isOpen, onClose, returnFocusRef }) {
  const { counts } = usePortalCounts()
  const closeButtonRef = useRef(null)
  const panelRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined

    const previousOverflow = document.body.style.overflow
    const returnFocusElement = returnFocusRef.current
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }

      if (event.key !== 'Tab') return

      const focusableElements = panelRef.current?.querySelectorAll(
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
      returnFocusElement?.focus()
    }
  }, [isOpen, onClose, returnFocusRef])

  return (
    <>
      <button
        className={`worker-sidebar-overlay${isOpen ? ' is-visible' : ''}`}
        type="button"
        aria-label="Close worker navigation"
        aria-hidden={!isOpen}
        tabIndex={isOpen ? 0 : -1}
        onClick={onClose}
      />
      <aside
        ref={panelRef}
        id="worker-navigation-panel"
        className={`worker-sidebar${isOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-label="Worker navigation"
        aria-modal={isOpen ? 'true' : undefined}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className="worker-sidebar-heading">
          <div>
            <span className="worker-sidebar-eyebrow">CoNest</span>
            <h2>Worker portal</h2>
          </div>
          <button
            ref={closeButtonRef}
            className="worker-sidebar-close"
            type="button"
            aria-label="Close worker navigation"
            onClick={onClose}
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <nav className="worker-sidebar-links" aria-label="Worker pages">
          {workerPages.map(({ label, path, Icon }) => {
            const count = path === 'requests'
              ? counts.pendingRequests
              : path === 'messages'
                ? counts.unreadMessages
                : path === 'notifications'
                  ? counts.unreadNotifications
                  : 0
            return (
              <NavLink
                key={path}
                to={`/worker/${path}`}
                end
                className={({ isActive }) =>
                  `worker-sidebar-link${isActive ? ' is-active' : ''}`
                }
                onClick={onClose}
              >
                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                <span className="worker-sidebar-link-label">{label}</span>
                <CountBadge count={count} />
              </NavLink>
            )
          })}
        </nav>
      </aside>
    </>
  )
}

export default WorkerSidebar
