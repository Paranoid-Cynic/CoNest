import { BadgeCheck, HandCoins, HeartHandshake, ShieldPlus } from 'lucide-react'
import SectionHeading from '../common/SectionHeading.jsx'
import './WhyChooseUs.css'

const features = [
  { icon: BadgeCheck, title: 'Verified Professionals', text: 'Every worker goes through an appropriate verification process.' },
  { icon: HandCoins, title: 'Fair Opportunities', text: 'Transparent job allocation and fair earning opportunities for workers.' },
  { icon: HeartHandshake, title: 'Community-Owned Approach', text: 'A cooperative model that encourages shared responsibility and community growth.' },
  { icon: ShieldPlus, title: 'Worker Welfare', text: 'Support for worker welfare, benefits and insurance programmes.' },
]

function WhyChooseUs() {
  return (
    <section className="why-section section-shell reveal" id="about">
      <div className="content-width">
        <SectionHeading
          eyebrow="Why CoNest"
          title="More Than a Service Platform"
          description="CoNest puts people and shared purpose at the centre of every local service."
        />
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, text }, index) => (
            <article className="feature-card" key={title}>
              <span className="feature-card__number">0{index + 1}</span>
              <span className="feature-card__icon"><Icon aria-hidden="true" size={24} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default WhyChooseUs
