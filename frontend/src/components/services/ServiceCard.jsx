import { ArrowUpRight } from 'lucide-react'
import './ServicesSection.css'

function ServiceCard({ service }) {
  const Icon = service.icon
  return (
    <article className="service-card" id={service.slug}>
      <span className="service-card__icon"><Icon aria-hidden="true" size={22} /></span>
      <h3>{service.name}</h3>
      <p>{service.description}</p>
      <a href={`#${service.slug}`} className="service-card__action">
        Explore Service <ArrowUpRight aria-hidden="true" size={15} />
      </a>
    </article>
  )
}

export default ServiceCard
