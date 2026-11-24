import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'
import './PortalLayout.css'

function PortalLayout({ title, links, user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="portal-shell d-flex flex-column bg-light">
      <header className="portal-header">
        <div className="portal-header-inner content-width">
          <Link className="portal-brand" to="/" onClick={() => setMenuOpen(false)}>
            <span className="portal-brand-mark">C</span>
            <span>CoNest <small>{title}</small></span>
          </Link>
          <button
            className="portal-menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close portal menu' : 'Open portal menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className={`portal-menu${menuOpen ? ' is-open' : ''}`}>
            <nav aria-label={`${title} navigation`} className="portal-nav">
            {links.map((link) => (
              <NavLink
                className="portal-nav-link text-secondary"
                end
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
            </nav>
            {user && (
              <div className="portal-account">
                <span className="portal-account-name">{user.fullName}</span>
                {onLogout && (
                  <button className="portal-logout" type="button" onClick={onLogout}>
                    <LogOut size={16} aria-hidden="true" />
                    <span>Log out</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="flex-grow-1">
        <Outlet />
      </main>
    </div>
  )
}

export default PortalLayout
