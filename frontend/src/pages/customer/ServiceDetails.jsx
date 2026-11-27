import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, BriefcaseBusiness, CalendarDays, Clock3, MapPin, Star } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import BookingRequestForm from '../../components/customer/BookingRequestForm.jsx'
import CustomerPortalNav from '../../components/customer/CustomerPortalNav.jsx'
import ServiceImageGallery from '../../components/customer/ServiceImageGallery.jsx'
import { getCustomerService } from '../../services/customerApi.js'
import './ServiceDetails.css'

const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
}).format(amount)

const formatDate = (date) => new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
}).format(new Date(date))

const getInitials = (name) => name
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part[0].toUpperCase())
  .join('')

function ServiceDetails() {
  const { serviceId } = useParams()
  const bookingRef = useRef(null)
  const [loadedServiceId, setLoadedServiceId] = useState(null)
  const [service, setService] = useState(null)
  const [error, setError] = useState('')
  const [showBooking, setShowBooking] = useState(false)
  const loading = loadedServiceId !== serviceId

  useEffect(() => {
    let active = true
    getCustomerService(serviceId)
      .then((result) => {
        if (active) {
          setService(result)
          setError('')
          setShowBooking(false)
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Unable to load this service.')
      })
      .finally(() => {
        if (active) setLoadedServiceId(serviceId)
      })
    return () => { active = false }
  }, [serviceId])

  useEffect(() => {
    if (showBooking) bookingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [showBooking])

  if (loading) {
    return (
      <main className="customer-service-detail-page">
        <CustomerPortalNav />
        <p className="customer-detail-status" role="status">Loading service details...</p>
      </main>
    )
  }
  if (error || !service) {
    return (
      <main className="customer-service-detail-page">
        <CustomerPortalNav />
        <div className="customer-detail-error">
          <h1>Service unavailable</h1>
          <p role="alert">{error || 'This service could not be found.'}</p>
          <Link to="/homepage"><ArrowLeft size={16} aria-hidden="true" /> Back to services</Link>
        </div>
      </main>
    )
  }

  const mapUrl = `https://www.openstreetmap.org/?mlat=${service.location.latitude}&mlon=${service.location.longitude}#map=14/${service.location.latitude}/${service.location.longitude}`
  const providerName = service.businessName?.trim() || service.worker?.name?.trim() || ''

  return (
    <main className="customer-service-detail-page">
      <CustomerPortalNav />
      <div className="customer-service-detail-container">
        <Link className="customer-detail-back" to="/homepage">
          <ArrowLeft size={16} aria-hidden="true" /> Back to services
        </Link>
        <div className="customer-service-detail-grid">
          <div className="customer-service-detail-content">
            <ServiceImageGallery key={service.publicId} images={service.images} serviceName={service.name} />
            <section className="customer-detail-panel">
              <span className="customer-worker-service-category">{service.category}</span>
              <h1>{service.name}</h1>
              <div className="customer-detail-worker-summary">
                {service.worker.profileImage ? (
                  <img src={service.worker.profileImage} alt="" />
                ) : (
                  <span className="customer-worker-avatar" aria-hidden="true">{getInitials(providerName || 'CoNest')}</span>
                )}
                <div>
                  {providerName && <strong>{providerName}</strong>}
                  <span>CoNest service professional</span>
                </div>
                <span className="customer-detail-rating">
                  <Star size={16} fill={service.worker.rating === null ? 'none' : 'currentColor'} aria-hidden="true" />
                  {service.worker.rating === null ? 'New' : service.worker.rating.toFixed(1)}
                  {service.worker.reviewCount > 0 && <small>({service.worker.reviewCount})</small>}
                </span>
              </div>
              {service.description && (
                <div className="customer-detail-description">
                  <h2>About this service</h2>
                  <p>{service.description}</p>
                </div>
              )}
              <div className="customer-detail-facts">
                <div>
                  <span className="customer-detail-fact-icon"><BriefcaseBusiness size={16} aria-hidden="true" /></span>
                  <div>
                    <strong>{service.experienceYears} {service.experienceYears === 1 ? 'year' : 'years'}</strong>
                    <span>Experience</span>
                  </div>
                </div>
                <div>
                  <span className="customer-detail-fact-icon"><MapPin size={16} aria-hidden="true" /></span>
                  <div>
                    <strong>{service.radiusKm} km</strong>
                    <span>Service radius</span>
                  </div>
                </div>
                <div>
                  <span className="customer-detail-fact-icon"><CalendarDays size={16} aria-hidden="true" /></span>
                  <div>
                    <strong>{service.availableDays.length}</strong>
                    <span>Available days</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="customer-detail-panel customer-detail-availability">
              <h2>Availability</h2>
              <p><Clock3 size={17} aria-hidden="true" /> {service.workingHours.start}–{service.workingHours.end} <small>{service.timeZone}</small></p>
              <div>{service.availableDays.map((day) => <span key={day}>{day}</span>)}</div>
            </section>

            <section className="customer-detail-panel customer-detail-reviews">
              <header>
                <h2>Customer Reviews</h2>
                {service.worker.reviewCount > 0 && (
                  <span><Star size={15} fill="currentColor" aria-hidden="true" /> {service.worker.rating.toFixed(1)} · {service.worker.reviewCount} reviews</span>
                )}
              </header>
              {service.reviews.length ? service.reviews.map((review, index) => (
                <article className="customer-detail-review" key={`${review.date}-${review.rating}-${index}`}>
                  <div>
                    <strong>{review.customerName}</strong>
                    <time dateTime={review.date}>{formatDate(review.date)}</time>
                  </div>
                  <span aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }, (_, index) => <Star key={index} size={14} fill="currentColor" aria-hidden="true" />)}
                  </span>
                  <p>{review.description}</p>
                </article>
              )) : (
                <p className="customer-detail-no-reviews">No customer reviews yet.</p>
              )}
            </section>
          </div>

          <aside className="customer-service-detail-sidebar">
            <section className="customer-detail-panel customer-detail-booking-card">
              <p className="customer-detail-eyebrow">Service pricing</p>
              {service.hourlyRate !== undefined && service.hourlyRate !== null && (
                <div className="customer-detail-price"><strong>{formatCurrency(service.hourlyRate)}</strong><span>per hour</span></div>
              )}
              {service.dailyRate !== undefined && service.dailyRate !== null && (
                <div className="customer-detail-price"><strong>{formatCurrency(service.dailyRate)}</strong><span>per day</span></div>
              )}
              <button className="customer-book-now-button" type="button" onClick={() => setShowBooking(true)}>
                <CalendarDays size={17} aria-hidden="true" /> Book Now
              </button>
              {showBooking && (
                <div className="customer-booking-container" ref={bookingRef}>
                  <h2>Request this service</h2>
                  <BookingRequestForm key={service.publicId} service={service} />
                </div>
              )}
            </section>

            <section className="customer-detail-panel customer-detail-location">
              <h2>Service location</h2>
              <p><MapPin size={17} aria-hidden="true" />{service.location.address}</p>
              <a href={mapUrl} target="_blank" rel="noreferrer">View location on OpenStreetMap</a>
            </section>
          </aside>
        </div>
      </div>
    </main>
  )
}

export default ServiceDetails
