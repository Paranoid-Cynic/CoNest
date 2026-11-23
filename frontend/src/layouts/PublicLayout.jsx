import { Outlet } from 'react-router-dom'
import SiteFooter from '../components/footer/SiteFooter.jsx'
import SiteNavbar from '../components/navbar/SiteNavbar.jsx'

function PublicLayout() {
  return (
    <div className="d-flex min-vh-100 flex-column">
      <SiteNavbar />
      <main className="site-main">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  )
}

export default PublicLayout
