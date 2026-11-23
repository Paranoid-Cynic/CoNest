import { CalendarDays, CircleDollarSign, HeartHandshake, BriefcaseBusiness, ArrowUpRight } from 'lucide-react'
import PrimaryButton from '../common/PrimaryButton.jsx'
import './BecomeWorker.css'

const benefits = [
  { icon: BriefcaseBusiness, text: 'Access service opportunities' },
  { icon: CalendarDays, text: 'Manage your work schedule' },
  { icon: CircleDollarSign, text: 'Track your earnings' },
  { icon: HeartHandshake, text: 'Become part of a cooperative community' },
]

function BecomeWorker() {
  return (
    <section className="worker-section section-shell reveal" id="worker">
      <div className="content-width">
        <div className="worker-panel">
          <div className="worker-copy">
            <p className="worker-eyebrow">Grow with CoNest</p>
            <h2>Your Skills Deserve Better Opportunities.</h2>
            <p className="worker-description">
              Join a community that values your work, supports fair earnings and creates opportunities for skilled local professionals.
            </p>
            <div className="worker-benefits">
              {benefits.map(({ icon: Icon, text }) => (
                <div key={text}><Icon aria-hidden="true" size={18} /><span>{text}</span></div>
              ))}
            </div>
            <PrimaryButton to="/join-as-worker" variant="primary">Join Our Community</PrimaryButton>
          </div>
          <div className="worker-visual" aria-label="Professional worker community illustration">
            <div className="worker-portrait">
              <div className="portrait-head" />
              <div className="portrait-body">
                <div className="portrait-tool"><ArrowUpRight size={22} /></div>
              </div>
            </div>
            <div className="worker-badge worker-badge--one"><span>+</span><div><strong>Fair opportunities</strong><small>Skills meet trust</small></div></div>
            <div className="worker-badge worker-badge--two"><span>Co</span><div><strong>Community first</strong><small>Shared ownership</small></div></div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default BecomeWorker
