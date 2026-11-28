import { useEffect, useState } from 'react'
import { CalendarDays, Clock3, MapPin } from 'lucide-react'
import { getWorkerBookings } from '../../services/workerApi.js'
import './WorkerBookings.css'

const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
}).format(amount || 0)

const formatSchedule = (booking) => new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: booking.timeZone || 'UTC',
}).format(new Date(booking.scheduledAt))

function WorkerBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadBookings = () => getWorkerBookings()
      .then((items) => {
        if (active) {
          setBookings(items)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Unable to load your bookings.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    loadBookings()
    const timer = window.setInterval(loadBookings, 8000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [])

  if (loading) {
    return <main className="worker-portal-main"><p className="worker-loading" role="status">Loading your bookings…</p></main>
  }

  return (
    <main className="worker-portal-main">
      <header className="worker-page-heading">
        <p className="worker-eyebrow">Your schedule</p>
        <h1>Bookings</h1>
        <p>Accepted service requests and their latest status.</p>
      </header>
      {error && <p className="worker-notice worker-notice--error" role="alert">{error}</p>}
      {bookings.length ? (
        <div className="worker-booking-list">
          {bookings.map((booking) => (
            <article className="worker-booking-card worker-portal-card" key={booking._id}>
              <header>
                <div>
                  <span>{booking.service?.category || 'Service'}</span>
                  <h2>{booking.service?.name || 'Service booking'}</h2>
                </div>
                <span className={`booking-status booking-status--${booking.status}`}>{booking.status.replace('_', ' ')}</span>
              </header>
              <p className="worker-booking-customer">Customer: <strong>{booking.customer?.fullName || 'CoNest customer'}</strong></p>
              <div className="worker-booking-facts">
                <span><CalendarDays size={15} aria-hidden="true" />{formatSchedule(booking)}</span>
                <span><Clock3 size={15} aria-hidden="true" />{booking.duration} {booking.rateType === 'hourly' ? 'hour(s)' : 'day(s)'}</span>
                <span><MapPin size={15} aria-hidden="true" />{booking.serviceAddress || 'Address not provided'}</span>
              </div>
              <footer>
                <span>{booking.instructions || 'No additional instructions'}</span>
                <strong>{formatCurrency(booking.amount)}</strong>
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <div className="worker-booking-empty worker-portal-card">
          <CalendarDays size={26} aria-hidden="true" />
          <h2>No bookings yet</h2>
          <p>When you accept a request, its status and schedule will appear here.</p>
        </div>
      )}
    </main>
  )
}

export default WorkerBookings
