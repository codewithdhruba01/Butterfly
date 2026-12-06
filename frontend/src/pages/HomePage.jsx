import React, { useRef } from 'react'
import useHomepageReveal from '../lib/useHomepageReveal.js'
import usePageSeo from '../lib/usePageSeo.js'
import HeroSection from '../components/landing/Hero/HeroSection.jsx'
import ServicesSection from '../components/landing/Services/ServicesSection.jsx'
import FeatureSection from '../components/landing/Features/FeatureSection.jsx'
import ContextSection from '../components/landing/Context/ContextSection.jsx'
import FrequentlyAskedQuestions from '../components/landing/FAQ/FrequentlyAskedQuestions.jsx'
import IntegrationCTA from '../components/landing/CTA/IntegrationCTA.jsx'
import Footer from '../layout/Footer.jsx'

export default function HomePage() {
  const homeRef = useRef(null)
  useHomepageReveal(homeRef)
  usePageSeo({
    title: 'Butterfly - AI Knowledge Workspace & Local Architecture',
    description:
      'Connect PDFs, DOCX files, Google Drive folders, and web URLs to chat with your private knowledge base using hybrid BM25 + vector search and inline citations.',
    path: '/',
    image: '/og/home.webp',
    imageAlt: 'Butterfly homepage workspace preview',
  })

  return (
    <div className="home-page" ref={homeRef}>
      {/* 1. Hero Section (Includes Workplace Card below Get Started) */}
      <HeroSection />

      {/* 2. Services Section */}
      <ServicesSection />

      {/* 3. Feature Section */}
      <FeatureSection />

      {/* 4. Context Layer Section */}
      <ContextSection />

      {/* 5. Frequently Asked Questions */}
      <FrequentlyAskedQuestions />

      {/* 6. Final CTA - Integration */}
      <IntegrationCTA />

      {/* 7. Footer */}
      <Footer />
    </div>
  )
}
