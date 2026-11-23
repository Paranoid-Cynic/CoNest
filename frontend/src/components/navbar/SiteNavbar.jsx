import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { House, Menu, X } from 'lucide-react'
import PrimaryButton from '../common/PrimaryButton.jsx'
import './Navbar.css'

function SiteNavbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const closeMenu = () => setMenuOpen(false)
  const handleHome = (event) => {
    closeMenu()
    if (location.pathname === '/') {
      event.preventDefault()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      navigate('/')
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      })
    }
  }
  const handleExploreServices = (event) => {
    closeMenu()
    if (location.pathname === '/') {
      event.preventDefault()
      document.getElementById('services')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      navigate('/#services')
    }
  }

  return (
    <nav className={`site-navbar${scrolled ? ' is-scrolled' : ''}${menuOpen ? ' navbar-menu-open' : ''}`}>
      <div className="navbar-inner content-width">
        <Link className="brand" to="/" onClick={closeMenu} aria-label="CoNest home">
          <span className="brand-mark"><House aria-hidden="true" size={19} strokeWidth={2.2} /></span>
          <span>CoNest</span>
        </Link>
        <div className="navbar-links">
          <Link to="/" onClick={handleHome}>Home</Link>
          <Link to="/#services" onClick={handleExploreServices}>Explore Services</Link>
          <a href="/#how-it-works" onClick={closeMenu}>How It Works</a>
          <Link to="/about" onClick={closeMenu}>About Us</Link>
          <Link to="/join-as-worker" onClick={closeMenu}>Become a Worker</Link>
        </div>
        <div className="navbar-actions">
          <Link className="navbar-login" to="/login" onClick={closeMenu}>Login</Link>
          <PrimaryButton to="/register" variant="primary" showArrow={false}>Get Started</PrimaryButton>
        </div>
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </nav>
  )
}

export default SiteNavbar
