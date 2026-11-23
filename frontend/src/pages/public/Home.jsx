import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import HeroSection from '../../components/hero/HeroSection.jsx'
import ServicesSection from '../../components/services/ServicesSection.jsx'
import WhyChooseUs from '../../components/features/WhyChooseUs.jsx'
import HowItWorks from '../../components/how-it-works/HowItWorks.jsx'
import BecomeWorker from '../../components/worker/BecomeWorker.jsx'
import CommunitySection from '../../components/community/CommunitySection.jsx'

function Home() {
  const location = useLocation()

  useEffect(() => {
    if (location.hash) {
      const sectionId = location.hash.slice(1)
      window.requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    } else {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      })
    }

    const elements = document.querySelectorAll('.reveal')
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible')
      }),
      { threshold: 0.12 },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [location.hash])

  return (
    <>
      <HeroSection />
      <ServicesSection />
      <WhyChooseUs />
      <HowItWorks />
      <BecomeWorker />
      <CommunitySection />
    </>
  )
}

export default Home
