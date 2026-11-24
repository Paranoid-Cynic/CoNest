import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, CalendarDays, MapPin, ShieldCheck, UserRound } from 'lucide-react'
import { getWorkerProfile } from '../../services/workerApi.js'
import './WorkerPortal.css'

function WorkerDashboard() {
  const [worker, setWorker] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    getWorkerProfile()
      .then((profile) => {
        if (active) setWorker(profile)
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Unable to load your worker dashboard.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  if (loading) return <main className="worker-portal-main"><p className="worker-loading" role="status">Loading your dashboard...</p></main>
  if (error) return <main className="worker-portal-main"><p className="worker-notice worker-notice--error" role="alert">{error}</p></main>
  if (!worker) return null

  const isActive = ['active', 'approved', 'pending'].includes(worker.accountStatus)
  const statusLabel = isActive ? 'Active' : worker.accountStatus

  return (
    <main className="worker-portal-main">
      <section className="worker-welcome">
        <div>
          <p className="worker-eyebrow">Your CoNest workspace</p>
          <h1>Welcome, {worker.fullName.split(' ')[0]}!</h1>
          <p>Manage your worker profile and stay up to date with your account.</p>
        </div>
        <div className={`worker-status-badge worker-status-badge--${isActive ? 'active' : worker.accountStatus}`} role="status">
          <ShieldCheck size={17} aria-hidden="true" />
          {statusLabel}
        </div>
      </section>

      <section className="worker-dashboard-grid" aria-label="Worker account overview">
        <article className="worker-portal-card worker-summary-card">
          <div className="worker-card-heading">
            <span className="worker-card-icon"><BriefcaseBusiness size={19} aria-hidden="true" /></span>
            <span>My services</span>
          </div>
          <h2>{worker.serviceType}</h2>
          <div className="worker-skill-list">
            {worker.skills.map((skill) => <span className="worker-skill-chip" key={skill}>{skill}</span>)}
          </div>
          <Link className="worker-card-link" to="/worker/profile">
            Manage services <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </article>

        <article className="worker-portal-card worker-summary-card">
          <div className="worker-card-heading">
            <span className="worker-card-icon worker-card-icon--peach"><MapPin size={19} aria-hidden="true" /></span>
            <span>Service location</span>
          </div>
          <h2 className="worker-location">{worker.address}</h2>
          <p className="worker-card-copy">{worker.experienceYears} {worker.experienceYears === 1 ? 'year' : 'years'} of experience</p>
          <Link className="worker-card-link" to="/worker/profile">
            View my profile <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </article>

        <article className="worker-portal-card worker-summary-card">
          <div className="worker-card-heading">
            <span className="worker-card-icon worker-card-icon--green"><CalendarDays size={19} aria-hidden="true" /></span>
            <span>Availability</span>
          </div>
          <h2>{worker.availability}</h2>
          <p className="worker-card-copy">Your current working preference</p>
          <Link className="worker-card-link" to="/worker/profile">
            Update availability <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </article>
      </section>

      <section className="worker-portal-card worker-next-steps">
        <div>
          <p className="worker-eyebrow">Your profile</p>
          <h2>Keep your information up to date</h2>
          <p>Make sure your service details and availability reflect the work you want to take on.</p>
        </div>
        <Link className="worker-outline-link" to="/worker/profile"><UserRound size={17} aria-hidden="true" /> Edit profile</Link>
      </section>

      <section className="worker-portal-card worker-future-note">
        <div className="worker-future-note-icon"><BriefcaseBusiness size={20} aria-hidden="true" /></div>
        <div>
          <h2>Job and booking tools are coming later</h2>
          <p>CoNest does not have worker job or booking management yet. This space will show those tools when they become available.</p>
        </div>
      </section>
    </main>
  )
}

export default WorkerDashboard
