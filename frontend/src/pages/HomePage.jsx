import React, { useRef } from 'react'
import useHomepageReveal from '../lib/useHomepageReveal.js'
import HeroSection from '../components/landing/Hero/HeroSection.jsx'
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
      {/* 1. Hero Section (Includes Workplace Card under Get Started button) */}
      <HeroSection />

      {/* 2. Services Section */}
      <ServicesSection />

      {/* 3. Feature Section */}
      <FeatureSection />

      {/* 4. Frequently Asked Questions */}
      <FrequentlyAskedQuestions />

      {/* 5. Final CTA - Integration */}
      <IntegrationCTA />

      {/* 6. Footer */}
      <Footer />
    </div>
  )
}
