import { HandCoins, HeartHandshake, UsersRound } from 'lucide-react'
import SectionHeading from '../common/SectionHeading.jsx'
import './WhyChooseUs.css'

const features = [
  { icon: UsersRound, title: 'Expertise Within Reach', text: 'Connecting households with skilled professionals in their local communities, making the right expertise easily accessible.' },
  { icon: HandCoins, title: 'Fair Opportunities', text: 'Transparent job allocation and fair earning opportunities for workers.' },
  { icon: HeartHandshake, title: 'Community-Owned Approach', text: 'A cooperative model that encourages shared responsibility and community growth.' },
  { icon: HeartHandshake, title: 'Stronger Together', text: 'Building a supportive cooperative community where workers can grow, contribute and thrive.' },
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
