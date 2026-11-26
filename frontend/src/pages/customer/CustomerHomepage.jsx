import { useEffect, useRef, useState } from 'react'
import { CarFront, House, Sparkles, Wrench } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import CustomerPortalNav from '../../components/customer/CustomerPortalNav.jsx'
import CustomerServiceCard from '../../components/customer/CustomerServiceCard.jsx'
import { getCustomerServices } from '../../services/customerApi.js'
import { serviceCategories } from '../../data/services.js'
import './CustomerHomepage.css'

const categoryIcons = {
  lavender: House,
  peach: Wrench,
  rose: Sparkles,
  sage: CarFront,
}

function CustomerHomepage() {
  const { user } = useAuth()
  const requestId = useRef(0)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [services, setServices] = useState([])
  const [loadingServices, setLoadingServices] = useState(false)
  const [serviceError, setServiceError] = useState('')

  useEffect(() => () => {
    requestId.current += 1
  }, [])

  const handleCategorySelect = async (category) => {
    const currentRequestId = requestId.current + 1
    requestId.current = currentRequestId
    setSelectedCategory(category.title)
    setServices([])
    setLoadingServices(true)
    setServiceError('')

    try {
      const results = await getCustomerServices(category.title)
      if (requestId.current === currentRequestId) setServices(results)
    } catch (error) {
      if (requestId.current === currentRequestId) {
        setServiceError(error.response?.data?.message || 'Unable to load services for this category.')
      }
    } finally {
      if (requestId.current === currentRequestId) setLoadingServices(false)
    }
  }

  return (
    <main className="customer-home">
      <CustomerPortalNav />

      <section className="customer-welcome">
        <div>
          <p>Customer Community</p>
          <p className="customer-greeting">Welcome, {user?.fullName || 'Customer'}</p>
          <h1>Welcome to CoNest</h1>
          <span>Trusted hands. Stronger communities. Find reliable local services and connect with skilled professionals.</span>
        </div>
        <button type="button" onClick={() => document.getElementById('customer-services')?.scrollIntoView({ behavior: 'smooth' })}>
          Explore Services
        </button>
      </section>

      <section className="customer-services" id="customer-services">
        <header>
          <p>Explore Services</p>
          <h2>What do you need today?</h2>
        </header>
        <div className="customer-category-picker" role="group" aria-label="Choose a service category">
          {serviceCategories.map((category) => {
            const Icon = categoryIcons[category.accent]
            const selected = selectedCategory === category.title
            return (
              <button
                type="button"
                className={`customer-category-option${selected ? ' is-selected' : ''}`}
                key={category.title}
                aria-pressed={selected}
                onClick={() => handleCategorySelect(category)}
              >
                <span><Icon size={20} aria-hidden="true" /></span>
                <strong>{category.title}</strong>
                <small>{selected ? 'Selected category' : 'Browse local services'}</small>
              </button>
            )
          })}
        </div>

        <section className="customer-worker-services" aria-live="polite" aria-busy={loadingServices}>
          {!selectedCategory && (
            <div className="customer-worker-services-empty">
              <span><House size={23} aria-hidden="true" /></span>
              <h3>Choose a category to get started</h3>
              <p>Browse services offered by CoNest workers in the category you need.</p>
            </div>
          )}
          {selectedCategory && loadingServices && (
            <p className="customer-services-status" role="status">Finding services in {selectedCategory}…</p>
          )}
          {selectedCategory && serviceError && <p className="customer-services-error" role="alert">{serviceError}</p>}
          {selectedCategory && !loadingServices && !serviceError && services.length === 0 && (
            <div className="customer-worker-services-empty">
              <span><Wrench size={23} aria-hidden="true" /></span>
              <h3>No services in this category yet</h3>
              <p>There aren't any worker services listed under {selectedCategory} yet. Check another category or come back soon.</p>
            </div>
          )}
          {selectedCategory && !loadingServices && !serviceError && services.length > 0 && (
            <>
              <div className="customer-worker-services-heading">
                <div>
                  <p>{selectedCategory}</p>
                  <h3>Available local services</h3>
                </div>
                <span>{services.length} {services.length === 1 ? 'service' : 'services'}</span>
              </div>
              <div className="customer-worker-service-grid">
                {services.map((service) => <CustomerServiceCard service={service} key={service.id} />)}
              </div>
            </>
          )}
        </section>
      </section>
    </main>
  )
}

export default CustomerHomepage
