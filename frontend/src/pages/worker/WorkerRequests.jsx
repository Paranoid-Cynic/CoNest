import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, Clock3, MapPin, MessageCircle, UserRound } from 'lucide-react'
import {
  createWorkerConversation,
  getWorkerRequests,
  updateWorkerRequest,
} from '../../services/workerApi.js'
import { usePortalCounts } from '../../context/usePortalCounts.js'
import './WorkerRequests.css'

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

function WorkerRequests() {
  const navigate = useNavigate()
  const { refreshCounts } = usePortalCounts()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyBookingId, setBusyBookingId] = useState('')

  const loadRequests = useCallback(async () => {
    const updated = await getWorkerRequests()
    setBookings(updated)
    setError('')
  }, [])

  useEffect(() => {
    let active = true
    const initialLoad = async () => {
      try {
        const requests = await getWorkerRequests()
        if (active) {
          setBookings(requests)
          setError('')
        }
      } catch (requestError) {
        if (active) setError(requestError.response?.data?.message || 'Unable to load booking requests.')
      } finally {
        if (active) setLoading(false)
      }
    }
    initialLoad()
    const timer = window.setInterval(() => {
      getWorkerRequests()
        .then((requests) => {
          if (active) {
            setBookings(requests)
            setError('')
          }
        })
        .catch((requestError) => {
          if (active) setError(requestError.response?.data?.message || 'Unable to refresh booking requests.')
        })
    }, 7000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [])

  const updateStatus = async (booking, status) => {
    setBusyBookingId(booking._id)
    setActionError('')
    try {
      await updateWorkerRequest(booking._id, status)
      await refreshCounts()
      await loadRequests()
    } catch (requestError) {
      setActionError(requestError.response?.data?.message || 'Unable to update this request.')
    } finally {
      setBusyBookingId('')
    }
  }

  const openConversation = async (booking) => {
    setBusyBookingId(booking._id)
    setActionError('')
    try {
      const conversation = await createWorkerConversation(booking._id)
      navigate(`/worker/messages?conversation=${conversation.id}`)
    } catch (requestError) {
      setActionError(requestError.response?.data?.message || 'Unable to open a conversation.')
    } finally {
      setBusyBookingId('')
    }
  }

  if (loading) {
    return <main className="worker-portal-main"><p className="worker-loading" role="status">Loading booking requests…</p></main>
  }

  return (
    <main className="worker-portal-main worker-requests-page">
      <header className="worker-page-heading">
        <p className="worker-eyebrow">Manage your work</p>
        <h1>Booking requests</h1>
        <p>Review incoming service requests and connect with customers.</p>
      </header>
      {error && <p className="worker-notice worker-notice--error" role="alert">{error}</p>}
      {actionError && <p className="worker-notice worker-notice--error" role="alert">{actionError}</p>}
      {bookings.length ? (
        <div className="worker-request-list">
          {bookings.map((booking) => (
            <article className="worker-request-card worker-portal-card" key={booking._id}>
              <header className="worker-request-card-header">
                <div className="worker-request-customer">
                  <span className="worker-request-avatar"><UserRound size={20} aria-hidden="true" /></span>
                  <div>
                    <h2>{booking.customer?.fullName || 'CoNest customer'}</h2>
                    <p>{booking.customer?.email || ''}{booking.customer?.phoneNumber ? ` · ${booking.customer.phoneNumber}` : ''}</p>
                  </div>
                </div>
                <span className="worker-request-pending">Pending</span>
              </header>
              <div className="worker-request-service">
                <span>{booking.service?.category || 'Service'}</span>
                <strong>{booking.service?.name || 'Service request'}</strong>
                {booking.service?.businessName && <small>{booking.service.businessName}</small>}
              </div>
              <div className="worker-request-facts">
                <span><CalendarDays size={16} aria-hidden="true" />{formatSchedule(booking)}</span>
                <span><Clock3 size={16} aria-hidden="true" />{booking.duration} {booking.rateType === 'hourly' ? 'hour(s)' : 'day(s)'} · {booking.rateType}</span>
                <span><MapPin size={16} aria-hidden="true" />{booking.serviceAddress || booking.service?.location?.address || 'Address not provided'}</span>
              </div>
              <div className="worker-request-budget">
                <span>Estimated budget</span>
                <strong>{formatCurrency(booking.amount)}</strong>
              </div>
              {booking.instructions && (
                <div className="worker-request-instructions">
                  <strong>Customer instructions</strong>
                  <p>{booking.instructions}</p>
                </div>
              )}
              <footer className="worker-request-actions">
                <button
                  type="button"
                  className="worker-request-message"
                  onClick={() => openConversation(booking)}
                  disabled={busyBookingId === booking._id}
                >
                  <MessageCircle size={16} aria-hidden="true" /> Message
                </button>
                <div>
                  <button
                    type="button"
                    className="worker-request-decline"
                    onClick={() => updateStatus(booking, 'rejected')}
                    disabled={busyBookingId === booking._id}
                  >
                    {busyBookingId === booking._id ? 'Updating…' : 'Decline'}
                  </button>
                  <button
                    type="button"
                    className="worker-request-accept"
                    onClick={() => updateStatus(booking, 'accepted')}
                    disabled={busyBookingId === booking._id}
                  >
                    {busyBookingId === booking._id ? 'Updating…' : 'Accept'}
                  </button>
                </div>
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <div className="worker-request-empty worker-portal-card">
          <CalendarDays size={27} aria-hidden="true" />
          <h2>You're all caught up</h2>
          <p>New booking requests will appear here as soon as a customer confirms their request.</p>
        </div>
      )}
    </main>
  )
}

export default WorkerRequests
