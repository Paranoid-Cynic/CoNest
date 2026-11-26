import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getWorkerReviews } from '../../services/workerApi.js'
import './WorkerPortal.css'
import './WorkerDashboard.css'

const formatReviewDate = (date) => new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
}).format(new Date(date))

function WorkerReviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getWorkerReviews()
      .then((data) => {
        if (active) setReviews(data)
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Unable to load your reviews.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  return (
    <main className="worker-portal-main">
      <header className="worker-page-heading">
        <p className="worker-eyebrow">Worker portal</p>
        <h1>Reviews</h1>
        <p>Customer feedback about your work on CoNest.</p>
      </header>
      {loading && <p className="worker-loading" role="status">Loading your reviews...</p>}
      {error && <p className="worker-notice worker-notice--error" role="alert">{error}</p>}
      {!loading && !error && reviews.length === 0 && (
        <div className="worker-portal-card worker-empty-state worker-empty-state--compact">
          <span className="worker-empty-icon worker-empty-icon--gold"><Star size={22} aria-hidden="true" /></span>
          <h2>No reviews yet</h2>
          <p>Customer feedback will appear here after your first review.</p>
          <Link className="worker-outline-link" to="/worker/dashboard">Back to dashboard</Link>
        </div>
      )}
      {!loading && reviews.length > 0 && (
        <div className="worker-review-list">
          {reviews.map((review) => (
            <article className="worker-portal-card worker-review-card" key={review.id}>
              <div className="worker-review-topline">
                <h2>{review.customerName}</h2>
                <time dateTime={review.date}>{formatReviewDate(review.date)}</time>
              </div>
              <div className="worker-review-rating" aria-label={`${review.rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    size={16}
                    fill={index < review.rating ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                ))}
                <span>{review.rating.toFixed(1)}</span>
              </div>
              <p>{review.description}</p>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default WorkerReviews
