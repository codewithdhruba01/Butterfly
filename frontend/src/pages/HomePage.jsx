import React, { useRef } from 'react'
import useHomepageReveal from '../lib/useHomepageReveal.js'
import HeroSection from '../components/landing/Hero/HeroSection.jsx'
import Workplace from '../components/landing/Workplace/Workplace.jsx'
import ServicesSection from '../components/landing/Services/ServicesSection.jsx'
import FeatureSection from '../components/landing/Features/FeatureSection.jsx'
import FrequentlyAskedQuestions from '../components/landing/FAQ/FrequentlyAskedQuestions.jsx'
import IntegrationCTA from '../components/landing/CTA/IntegrationCTA.jsx'
import Footer from '../layout/Footer.jsx'

export default function HomePage() {
  const homeRef = useRef(null)
  useHomepageReveal(homeRef)

  return (
    <div className="home-page" ref={homeRef}>
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Workplace Section (Directly below Hero) */}
      <Workplace />

      {/* 3. Services Section */}
      <ServicesSection />

      {/* 4. Feature Section */}
      <FeatureSection />

      {/* 5. Frequently Asked Questions */}
      <FrequentlyAskedQuestions />

      {/* 6. Final CTA - Integration */}
      <IntegrationCTA />

      {/* 7. Footer */}
      <Footer />
    </div>
  )
}
