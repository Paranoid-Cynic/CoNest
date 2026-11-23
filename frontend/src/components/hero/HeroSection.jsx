import { BadgeCheck, Clock3, ShieldCheck, Users } from 'lucide-react'
import PrimaryButton from '../common/PrimaryButton.jsx'
import './HeroSection.css'

function HeroSection() {
  return (
    <section className="hero-section" id="home">
      <div className="hero-orbit hero-orbit--one" />
      <div className="hero-orbit hero-orbit--two" />
      <div className="content-width hero-grid">
        <div className="hero-copy reveal">
          <p className="hero-badge"><span />COMMUNITY-POWERED SERVICE PLATFORM</p>
          <h1>Every Service You Need.<br /><em>One Community</em> You Can Trust.</h1>
          <p className="hero-description">
            From everyday household help to skilled home professionals, discover trusted local workers who make your life easier while strengthening the communities they belong to.
          </p>
          <div className="hero-actions">
            <PrimaryButton href="#services">Explore Services</PrimaryButton>
            <PrimaryButton to="/join-as-worker" variant="secondary" showArrow={false}>Join as a Worker</PrimaryButton>
          </div>
          <div className="hero-trust">
            <div className="trust-avatars"><span>A</span><span>M</span><span>R</span></div>
            <div><strong>Built around people</strong><small>Local, cooperative, reliable</small></div>
          </div>
        </div>

        <div className="hero-visual reveal" aria-label="CoNest service community preview">
          <div className="hero-visual-glow" />
          <div className="service-stack">
            <div className="service-panel service-panel--main">
              <div className="panel-topline"><span>Neighbourhood services</span><BadgeCheck size={17} /></div>
              <div className="panel-service">
                <span className="panel-icon"><ShieldCheck size={23} /></span>
                <div><strong>Verified professional</strong><small>Ready to help near you</small></div>
              </div>
              <div className="panel-progress"><span /></div>
            </div>
            <div className="floating-card floating-card--top">
              <span className="floating-icon"><Users size={18} /></span>
              <div><strong>Community owned</strong><small>Shared responsibility</small></div>
            </div>
            <div className="floating-card floating-card--bottom">
              <span className="floating-icon floating-icon--peach"><Clock3 size={18} /></span>
              <div><strong>Flexible support</strong><small>At a time that works</small></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
