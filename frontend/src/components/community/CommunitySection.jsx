import { BriefcaseBusiness, HandHeart, House, Users } from 'lucide-react'
import SectionHeading from '../common/SectionHeading.jsx'
import './CommunitySection.css'

const values = [
  { icon: BriefcaseBusiness, title: 'Local employment' },
  { icon: HandHeart, title: 'Worker empowerment' },
  { icon: Users, title: 'Cooperative ownership' },
  { icon: House, title: 'Reliable household services' },
]

function CommunitySection() {
  return (
    <section className="community-section section-shell reveal">
      <div className="community-orb" />
      <div className="content-width community-inner">
        <SectionHeading
          eyebrow="Our community"
          title="Building Stronger Communities, One Service at a Time."
          description="CoNest is designed as a shared platform where skilled people, households and local responsibility come together."
          inverse
        />
        <div className="community-values">
          {values.map(({ icon: Icon, title }) => (
            <div className="community-value" key={title}>
              <span><Icon aria-hidden="true" size={20} /></span>
              <strong>{title}</strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CommunitySection
