import { House, LogOut, Settings, Wrench, Sparkles, CarFront } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import './CustomerHomepage.css'

const categories = [
  { title: 'Household Support', description: 'Care, cleaning and everyday home help.', image: '/images/services/maid.jpg', icon: House },
  { title: 'Home Maintenance', description: 'Trusted help for repairs and improvements.', image: '/images/services/plumbing.jpg', icon: Wrench },
  { title: 'Personal Care', description: 'Beauty, wellness and grooming services.', image: '/images/services/womens-salon.jpg', icon: Sparkles },
  { title: 'Transportation', description: 'Reliable local driver support.', image: '/images/services/driver.jpg', icon: CarFront },
]

function CustomerHomepage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <main className="customer-home">
      <nav className="customer-nav">
        <button className="customer-brand" type="button" onClick={() => navigate('/')} aria-label="CoNest home">
          <span className="brand-mark"><House aria-hidden="true" size={19} /></span>
          <span>CoNest</span>
        </button>
        <div className="customer-nav-actions">
          <button type="button" className="customer-profile" onClick={() => navigate('/homepage')}>
            <Settings aria-hidden="true" size={17} />
            <span>{user?.fullName || 'My Account'}</span>
          </button>
          <button type="button" className="customer-logout" onClick={handleLogout}>
            <LogOut aria-hidden="true" size={17} /> Logout
          </button>
        </div>
      </nav>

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
        <div className="customer-category-grid">
          {categories.map(({ title, description, image, icon: Icon }) => (
            <article className="customer-category-card" key={title}>
              <div className="customer-category-image">
                <img src={image} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true }} />
              </div>
              <div className="customer-category-copy">
                <span><Icon aria-hidden="true" size={19} /></span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default CustomerHomepage
