import { useAuth } from '../../context/AuthContext.jsx'
import CustomerPortalNav from '../../components/customer/CustomerPortalNav.jsx'
import ServicesSection from '../../components/services/ServicesSection.jsx'
import './CustomerHomepage.css'

function CustomerHomepage() {
  const { user } = useAuth()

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

      <ServicesSection
        id="customer-services"
        title="What do you need today?"
        serviceLinkPrefix="/homepage/services/"
        reveal={false}
      />
    </main>
  )
}

export default CustomerHomepage
