import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Pencil,
  Plus,
  Star,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { deleteWorkerService, getServiceImageUrl, getWorkerDashboard } from '../../services/workerApi.js'
import './WorkerPortal.css'
import './WorkerDashboard.css'

const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
}).format(amount)

const formatReviewDate = (date) => new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
}).format(new Date(date))

const statsCards = [
  { key: 'pendingRequests', title: 'Pending Requests', Icon: Clock3, tone: 'violet', empty: 'No pending requests' },
  { key: 'upcomingJobs', title: 'Upcoming Jobs', Icon: CalendarDays, tone: 'peach', empty: 'No upcoming jobs' },
  { key: 'completedJobs', title: 'Completed Jobs', Icon: CheckCircle2, tone: 'green', empty: 'No completed jobs yet' },
  { key: 'averageRating', title: 'Average Rating', Icon: Star, tone: 'gold', empty: 'No reviews yet' },
  { key: 'todayBookings', title: "Today's Bookings", Icon: BriefcaseBusiness, tone: 'blue', empty: 'No bookings today' },
]

function WorkerDashboard() {
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [dashboard, setDashboard] = useState(null)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [loading, setLoading] = useState(true)
  const [deletingServiceId, setDeletingServiceId] = useState('')
  const [success, setSuccess] = useState(location.state?.success || '')

  useEffect(() => {
    let active = true
    getWorkerDashboard()
      .then((data) => {
        if (active) setDashboard(data)
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Unable to load your worker dashboard.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const handleDelete = async (service) => {
    if (!window.confirm(`Delete "${service.name}"? This cannot be undone.`)) return
    setDeletingServiceId(service.id)
    setActionError('')
    setSuccess('')
    try {
      await deleteWorkerService(service.id)
      setDashboard((current) => ({
        ...current,
        services: current.services.filter((item) => item.id !== service.id),
      }))
      setSuccess(`${service.name} was deleted.`)
    } catch (requestError) {
      setActionError(requestError.response?.data?.message || 'Unable to delete this service. Please try again.')
    } finally {
      setDeletingServiceId('')
    }
  }

  if (loading) return <main className="worker-portal-main"><p className="worker-loading" role="status">Loading your dashboard...</p></main>
  if (error) return <main className="worker-portal-main"><p className="worker-notice worker-notice--error" role="alert">{error}</p></main>
  if (!dashboard) return null

  return (
    <main className="worker-portal-main worker-dashboard-page">
      <section className="worker-welcome">
        <div>
          <p className="worker-eyebrow">Your CoNest workspace</p>
          <h1>Welcome, {user?.fullName?.split(' ')[0] || 'Worker'}!</h1>
          <p>Manage your worker profile and stay up to date with your account.</p>
        </div>
      </section>

      {success && <p className="worker-notice worker-notice--success" role="status">{success}</p>}
      {actionError && <p className="worker-notice worker-notice--error" role="alert">{actionError}</p>}

      <section className="worker-overview-grid" aria-label="Worker dashboard overview">
        {statsCards.map(({ key, title, Icon, tone, empty }) => {
          const value = dashboard.stats[key]
          const hasValue = value !== null && value !== undefined

          return (
            <article className="worker-portal-card worker-overview-card" key={key}>
              <span className={`worker-overview-icon worker-overview-icon--${tone}`}>
                <Icon size={19} aria-hidden="true" />
              </span>
              <p>{title}</p>
              <strong>{hasValue ? (key === 'averageRating' ? value.toFixed(1) : value) : '—'}</strong>
              <small>{hasValue && value !== 0 ? (key === 'averageRating' ? 'Based on customer reviews' : 'From your bookings') : empty}</small>
            </article>
          )
        })}
      </section>

      <section className="worker-content-section" aria-labelledby="worker-services-title">
        <header className="worker-content-heading">
          <div>
            <h2 id="worker-services-title">My Services</h2>
            <p>Manage the services you offer on CoNest.</p>
          </div>
          <Link className="worker-save-button" to="/worker/add-service">
            <Plus size={17} aria-hidden="true" />
            Add Service
          </Link>
        </header>

        {dashboard.services.length ? (
          <div className="worker-service-grid">
            {dashboard.services.map((service) => (
              <article className="worker-portal-card worker-service-card" key={service.id}>
                {service.images[0] ? (
                  <img className="worker-service-image" src={getServiceImageUrl(service.images[0].url)} alt={service.name} />
                ) : (
                  <div className="worker-service-image worker-service-image--empty">
                    <BriefcaseBusiness size={26} aria-hidden="true" />
                    <span>No service image</span>
                  </div>
                )}
                <div className="worker-service-copy">
                  <h3>{service.name}</h3>
                  {service.businessName && <p className="worker-service-business">{service.businessName}</p>}
                  <div className="worker-service-pricing">
                    {service.hourlyRate !== undefined && service.hourlyRate !== null && (
                      <span>{formatCurrency(service.hourlyRate)} / hour</span>
                    )}
                    {service.dailyRate !== undefined && service.dailyRate !== null && (
                      <span>{formatCurrency(service.dailyRate)} / day</span>
                    )}
                  </div>
                  <p className="worker-service-details">
                    {service.experienceYears} {service.experienceYears === 1 ? 'year' : 'years'} experience
                  </p>
                  <p className="worker-service-location"><MapPin size={14} aria-hidden="true" />{service.location.address}</p>
                  <p className="worker-service-availability"><CalendarDays size={14} aria-hidden="true" />{service.availableDays.join(', ')}</p>
                  <div className="worker-service-actions">
                    <button
                      type="button"
                      className="worker-service-action"
                      onClick={() => navigate(`/worker/add-service/${service.id}`)}
                    >
                      <Pencil size={15} aria-hidden="true" /> Edit
                    </button>
                    <button
                      type="button"
                      className="worker-service-action worker-service-action--danger"
                      onClick={() => handleDelete(service)}
                      disabled={deletingServiceId === service.id}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      {deletingServiceId === service.id ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="worker-portal-card worker-empty-state">
            <span className="worker-empty-icon"><BriefcaseBusiness size={23} aria-hidden="true" /></span>
            <h3>Show customers what you do</h3>
            <p>You haven't added a service yet. Add your first service to share your skills, pricing, and availability.</p>
            <Link className="worker-outline-link" to="/worker/add-service"><Plus size={16} aria-hidden="true" /> Add your first service</Link>
          </div>
        )}
      </section>

      <section className="worker-content-section" aria-labelledby="worker-reviews-title">
        <header className="worker-content-heading">
          <div>
            <h2 id="worker-reviews-title">Recent Reviews</h2>
            <p>See what customers are saying about your work.</p>
          </div>
          <Link className="worker-text-link" to="/worker/reviews">
            View All Reviews <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </header>
        {dashboard.reviews.length ? (
          <div className="worker-review-list">
            {dashboard.reviews.map((review) => (
              <article className="worker-portal-card worker-review-card" key={review.id}>
                <div className="worker-review-topline">
                  <h3>{review.customerName}</h3>
                  <time dateTime={review.date}>{formatReviewDate(review.date)}</time>
                </div>
                <div className="worker-review-rating" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      size={16}
                      fill={index < review.rating ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  ))}
                  <span>{review.rating.toFixed(1)}</span>
                </div>
                <p>{review.description}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="worker-portal-card worker-empty-state worker-empty-state--compact">
            <span className="worker-empty-icon worker-empty-icon--gold"><Star size={22} aria-hidden="true" /></span>
            <h3>No reviews yet</h3>
            <p>Customer feedback will appear here after your first review.</p>
          </div>
        )}
      </section>
    </main>
  )
}

export default WorkerDashboard
