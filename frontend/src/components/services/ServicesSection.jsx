import SectionHeading from '../common/SectionHeading.jsx'
import ServiceCard from './ServiceCard.jsx'
import { serviceCategories } from '../../data/services.js'
import './ServicesSection.css'

function ServicesSection() {
  return (
    <section className="services-section section-shell reveal" id="services">
      <div className="content-width">
        <SectionHeading
          eyebrow="Explore services"
          title="Everything Your Home Needs"
          description="Explore everyday services delivered by skilled and verified local professionals."
          align="center"
        />
        <div className="category-list">
          {serviceCategories.map((category) => (
            <div className={`service-category service-category--${category.accent}`} key={category.title}>
              <div className="category-heading">
                <span />
                <h3>{category.title}</h3>
              </div>
              <div className="service-grid">
                {category.services.map((service) => (
                  <ServiceCard key={service.slug} service={service} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ServicesSection
