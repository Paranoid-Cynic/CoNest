import './ServicesSection.css'
import { Link } from 'react-router-dom'

function ServiceCard({ service, to }) {
  const content = (
    <>
      <div className="service-card__image-wrap">
        <img
          className="service-card__image"
          src={service.image}
          alt={service.name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.hidden = true
          }}
        />
      </div>
      <h3>{service.name}</h3>
      <p>{service.description}</p>
    </>
  )

  if (to) {
    return (
      <Link
        className="service-card service-card--link"
        to={to}
        aria-label={`Find available ${service.name} providers`}
      >
        {content}
      </Link>
    )
  }

  return <article className="service-card" id={service.slug}>{content}</article>
}

export default ServiceCard
