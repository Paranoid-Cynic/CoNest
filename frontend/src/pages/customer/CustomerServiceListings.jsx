import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Search, Wrench } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import CustomerPortalNav from '../../components/customer/CustomerPortalNav.jsx'
import CustomerServiceCard from '../../components/customer/CustomerServiceCard.jsx'
import { getCustomerServicesByName } from '../../services/customerApi.js'
import { serviceCategories } from '../../data/services.js'
import './CustomerHomepage.css'
import './CustomerServiceListings.css'

const serviceOptions = serviceCategories.flatMap((category) => category.services)

function CustomerServiceListings() {
  const { serviceSlug } = useParams()
  const selectedService = serviceOptions.find((service) => service.slug === serviceSlug)
  const [services, setServices] = useState([])
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [loadedRequestKey, setLoadedRequestKey] = useState('')
  const [retry, setRetry] = useState(0)
  const requestKey = `${serviceSlug}:${retry}`
  const loading = Boolean(selectedService && loadedRequestKey !== requestKey)

  useEffect(() => {
    if (!selectedService) return undefined

    let active = true
    getCustomerServicesByName(selectedService.name)
      .then((results) => {
        if (active) {
          setServices(results)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Unable to load providers for this service.')
      })
      .finally(() => {
        if (active) setLoadedRequestKey(requestKey)
      })
    return () => { active = false }
  }, [requestKey, selectedService])

  const filteredServices = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase()
    if (!searchTerm) return services
    return services.filter((service) => [
      service.businessName,
      service.worker.name,
      service.location.address,
    ].some((value) => value.toLocaleLowerCase().includes(searchTerm)))
  }, [query, services])

  return (
    <main className="customer-home customer-service-listings-page">
      <CustomerPortalNav />
      <div className="customer-service-listings-container">
        <Link className="customer-listings-back" to="/homepage#customer-services">
          <ArrowLeft size={16} aria-hidden="true" /> Back to Explore Services
        </Link>

        {!selectedService ? (
          <section className="customer-service-listings-empty">
            <Wrench size={24} aria-hidden="true" />
            <h1>Service not found</h1>
            <p>Choose a service from Explore Services to see available providers.</p>
            <Link to="/homepage#customer-services">Explore Services</Link>
          </section>
        ) : (
          <>
            <header className="customer-service-listings-heading">
              <div>
                <p>Local CoNest professionals</p>
                <h1>{selectedService.name}</h1>
                <span>{selectedService.description}</span>
              </div>
              <img src={selectedService.image} alt="" />
            </header>

            <label className="customer-service-listings-search">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter by provider or location"
                aria-label="Filter providers by provider name or location"
              />
            </label>

            {loading && <p className="customer-services-status" role="status">Finding available {selectedService.name} providers…</p>}
            {!loading && error && (
              <div className="customer-service-listings-error" role="alert">
                <p>{error}</p>
                <button type="button" onClick={() => setRetry((current) => current + 1)}>Try again</button>
              </div>
            )}
            {!loading && !error && services.length === 0 && (
              <section className="customer-service-listings-empty">
                <Wrench size={24} aria-hidden="true" />
                <h2>No providers currently available</h2>
                <p>There are no active providers for {selectedService.name} right now. Please check back soon or explore another service.</p>
              </section>
            )}
            {!loading && !error && services.length > 0 && filteredServices.length === 0 && (
              <section className="customer-service-listings-empty">
                <Search size={24} aria-hidden="true" />
                <h2>No matching providers</h2>
                <p>Try a different provider name or location.</p>
              </section>
            )}
            {!loading && !error && filteredServices.length > 0 && (
              <>
                <div className="customer-service-listings-count">
                  <h2>Available providers</h2>
                  <span>{filteredServices.length} {filteredServices.length === 1 ? 'provider' : 'providers'}</span>
                </div>
                <div className="customer-worker-service-grid">
                  {filteredServices.map((service) => (
                    <CustomerServiceCard service={service} key={service.publicId} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </main>
  )
}

export default CustomerServiceListings
