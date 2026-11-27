import { CalendarDays, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getCustomerServiceImageUrl } from '../../services/customerApi.js'

const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
}).format(amount)

function CustomerServiceCard({ service }) {
  const image = service.images?.[0]

  return (
    <Link className="customer-worker-service-card" to={`/service/${service.publicId}`}>
      {image ? (
        <img
          className="customer-worker-service-image"
          src={getCustomerServiceImageUrl(image.url)}
          alt={service.name}
          loading="lazy"
        />
      ) : (
        <div className="customer-worker-service-image customer-worker-service-image--empty" aria-hidden="true">
          <MapPin size={24} />
          <span>Local service</span>
        </div>
      )}
      <div className="customer-worker-service-copy">
        <span className="customer-worker-service-category">{service.category}</span>
        <h3>{service.name}</h3>
        <p className="customer-worker-service-business">{service.businessName || service.worker.name}</p>
        <div className="customer-worker-service-meta">
          <span className="customer-worker-service-rating">
            <Star size={15} fill={service.worker.rating === null ? 'none' : 'currentColor'} aria-hidden="true" />
            {service.worker.rating === null ? 'New' : service.worker.rating.toFixed(1)}
            {service.worker.reviewCount > 0 && <small>({service.worker.reviewCount})</small>}
          </span>
          <span>{service.experienceYears} {service.experienceYears === 1 ? 'year' : 'years'} experience</span>
        </div>
        <div className="customer-worker-service-pricing">
          {service.hourlyRate !== undefined && service.hourlyRate !== null && (
            <span>{formatCurrency(service.hourlyRate)} <small>/ hour</small></span>
          )}
          {service.dailyRate !== undefined && service.dailyRate !== null && (
            <span>{formatCurrency(service.dailyRate)} <small>/ day</small></span>
          )}
        </div>
        <p className="customer-worker-service-location">
          <MapPin size={14} aria-hidden="true" />
          {service.location.address}
        </p>
        <p className="customer-worker-service-availability">
          <CalendarDays size={14} aria-hidden="true" />
          {service.availableDays.join(', ')}
        </p>
      </div>
    </Link>
  )
}

export default CustomerServiceCard
