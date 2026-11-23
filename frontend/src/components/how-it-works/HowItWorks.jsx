import { CalendarCheck2, Search, Sparkles } from 'lucide-react'
import SectionHeading from '../common/SectionHeading.jsx'
import './HowItWorks.css'

const steps = [
  { icon: Search, title: 'Explore', text: 'Browse services and find professionals who match your requirements.' },
  { icon: CalendarCheck2, title: 'Book', text: 'Choose a service, select a suitable professional and place your booking.' },
  { icon: Sparkles, title: 'Get It Done', text: 'Receive the service and share your feedback.' },
]

function HowItWorks() {
  return (
    <section className="how-section section-shell reveal" id="how-it-works">
      <div className="content-width">
        <SectionHeading
          eyebrow="How it works"
          title="From Need to Done"
          description="A simple, thoughtful path from finding the right help to completing the work."
          align="center"
        />
        <div className="process-grid">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <article className="process-step" key={title}>
              <div className="process-step__top">
                <span className="process-step__icon"><Icon aria-hidden="true" size={24} /></span>
                <span className="process-step__index">0{index + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
              {index < steps.length - 1 && <span className="process-line" aria-hidden="true" />}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
