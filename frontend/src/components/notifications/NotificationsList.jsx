import { useEffect, useState } from 'react'
import { Bell, CalendarDays, CheckCircle2 } from 'lucide-react'
import { usePortalCounts } from '../../context/usePortalCounts.js'
import { getPortalNotifications, markPortalNotificationsRead } from '../../services/portalApi.js'
import './NotificationsList.css'

const formatDate = (date) => new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
}).format(new Date(date))

function NotificationsList({ role }) {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { refreshCounts, markNotificationsSeen } = usePortalCounts()

  useEffect(() => {
    let active = true
    let requestPending = false
    const loadNotifications = async () => {
      if (requestPending) return
      requestPending = true
      try {
        const items = await getPortalNotifications(role)
        if (!active) return
        setNotifications(items)
        setError('')
        if (items.some((notification) => !notification.readAt)) {
          await markPortalNotificationsRead(role)
          if (active) {
            const readAt = new Date().toISOString()
            setNotifications((current) => current.map((notification) => (
              notification.readAt ? notification : { ...notification, readAt }
            )))
            markNotificationsSeen()
            await refreshCounts()
          }
        }
      } catch (requestError) {
        if (active) setError(requestError.response?.data?.message || 'Unable to load notifications.')
      } finally {
        requestPending = false
        if (active) setLoading(false)
      }
    }

    loadNotifications()
    const timer = window.setInterval(loadNotifications, 7000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [markNotificationsSeen, refreshCounts, role])

  return (
    <section className="portal-notifications">
      <header className="portal-notifications-heading">
        <span className="portal-notifications-icon"><Bell size={22} aria-hidden="true" /></span>
        <div>
          <p>{role === 'worker' ? 'Worker portal' : 'Customer portal'}</p>
          <h1>Notifications</h1>
          <span>Booking activity and important updates for your account.</span>
        </div>
      </header>
      {error && <p className="portal-notifications-error" role="alert">{error}</p>}
      {loading ? (
        <p className="portal-notifications-state" role="status">Loading notifications…</p>
      ) : notifications.length ? (
        <div className="portal-notification-list">
          {notifications.map((notification) => (
            <article
              className={`portal-notification-card${notification.readAt ? '' : ' is-unread'}`}
              key={notification._id}
            >
              <span className={`portal-notification-type portal-notification-type--${notification.type}`}>
                {notification.type === 'booking_request'
                  ? <CalendarDays size={18} aria-hidden="true" />
                  : <CheckCircle2 size={18} aria-hidden="true" />}
              </span>
              <div className="portal-notification-copy">
                <div className="portal-notification-titleline">
                  <h2>{notification.title}</h2>
                  {!notification.readAt && <span className="portal-notification-unread-dot" aria-label="Unread" />}
                </div>
                <p>{notification.body}</p>
                <time dateTime={notification.createdAt}>{formatDate(notification.createdAt)}</time>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="portal-notifications-empty">
          <Bell size={25} aria-hidden="true" />
          <h2>You're all caught up</h2>
          <p>Booking requests and status updates will appear here.</p>
        </div>
      )}
    </section>
  )
}

export default NotificationsList
