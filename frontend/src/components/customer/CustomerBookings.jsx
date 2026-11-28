import { useEffect, useState } from 'react'
import { CalendarDays, Clock3, MapPin } from 'lucide-react'
import { getCustomerBookings } from '../../services/customerApi.js'
import './CustomerBookings.css'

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

function CustomerBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadBookings = () => getCustomerBookings()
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

  return (
    <div className="customer-bookings-panel">
      {error && <p className="customer-bookings-error" role="alert">{error}</p>}
      {loading ? (
        <p className="customer-bookings-state" role="status">Loading your bookings…</p>
      ) : bookings.length ? (
        <div className="customer-booking-list">
          {bookings.map((booking) => (
            <article className="customer-booking-card" key={booking._id}>
              <div className="customer-booking-card-heading">
                <div>
                  <span>{booking.service?.category || 'Service'}</span>
                  <h2>{booking.service?.name || 'Service booking'}</h2>
                </div>
                <span className={`booking-status booking-status--${booking.status}`}>{booking.status.replace('_', ' ')}</span>
              </div>
              <p className="customer-booking-professional">Professional: <strong>{booking.worker?.user?.fullName || 'CoNest professional'}</strong></p>
              <div className="customer-booking-facts">
                <span><CalendarDays size={15} aria-hidden="true" />{formatSchedule(booking)}</span>
                <span><Clock3 size={15} aria-hidden="true" />{booking.duration} {booking.rateType === 'hourly' ? 'hour(s)' : 'day(s)'}</span>
                <span><MapPin size={15} aria-hidden="true" />{booking.serviceAddress || 'Address not provided'}</span>
              </div>
              <div className="customer-booking-card-footer">
                <span>{booking.instructions || 'No additional instructions'}</span>
                <strong>{formatCurrency(booking.amount)}</strong>
              </div>
              {booking.status === 'rejected' && (
                <p className="customer-booking-declined" role="status">This request was declined by the professional.</p>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="customer-bookings-empty">
          <CalendarDays size={26} aria-hidden="true" />
          <h2>No bookings yet</h2>
          <p>Once you request a service, its schedule and status will appear here.</p>
        </div>
      )}
    </div>
  )
}

export default CustomerBookings
