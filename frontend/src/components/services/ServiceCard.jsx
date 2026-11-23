import './ServicesSection.css'

function ServiceCard({ service }) {
  return (
    <article className="service-card" id={service.slug}>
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
    </article>
  )
}

export default ServiceCard
