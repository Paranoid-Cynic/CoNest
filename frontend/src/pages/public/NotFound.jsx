import { Link } from 'react-router-dom'
import PlaceholderPage from '../../components/common/PlaceholderPage.jsx'

function NotFound() {
  return (
    <PlaceholderPage
      title="Page not found"
      description="The page you requested does not exist."
    >
      <Link className="btn btn-outline-success mt-4" to="/">
        Return home
      </Link>
    </PlaceholderPage>
  )
}

export default NotFound
