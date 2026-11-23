import { useEffect } from 'react'
import HeroSection from '../../components/hero/HeroSection.jsx'
import ServicesSection from '../../components/services/ServicesSection.jsx'
import WhyChooseUs from '../../components/features/WhyChooseUs.jsx'
import HowItWorks from '../../components/how-it-works/HowItWorks.jsx'
import BecomeWorker from '../../components/worker/BecomeWorker.jsx'
import CommunitySection from '../../components/community/CommunitySection.jsx'

function Home() {
  useEffect(() => {
    const elements = document.querySelectorAll('.reveal')
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible')
      }),
      { threshold: 0.12 },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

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
