import { Link, NavLink, Outlet } from 'react-router-dom'

function PortalLayout({ title, links }) {
  return (
    <div className="portal-shell d-flex flex-column bg-light">
      <header className="navbar navbar-expand bg-white border-bottom">
        <div className="content-width d-flex flex-wrap align-items-center justify-content-between gap-3 py-2">
          <Link className="navbar-brand fw-semibold mb-0" to="/">
            {title}
          </Link>
          <nav aria-label={`${title} navigation`} className="d-flex flex-wrap gap-3">
            {links.map((link) => (
              <NavLink
                className="portal-nav-link text-secondary"
                end
                key={link.to}
                to={link.to}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-grow-1">
        <Outlet />
      </main>
    </div>
  )
}

export default PortalLayout
