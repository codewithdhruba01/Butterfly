import React, { useMemo, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Workplace from '../Workplace/Workplace.jsx'
import './hero.css'

export default function HeroSection() {
  const words = useMemo(() => ['Docs', 'Links', 'PDFs'], [])
  const [wordIndex, setWordIndex] = useState(0)

  const currentWord = words[wordIndex]

  useEffect(() => {
    const timer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % words.length)
    }, 1800)

    return () => window.clearInterval(timer)
  }, [words.length])

  return (
    <section className="hero-section" data-nav-theme="dark">
      <div className="hero-card-frame">
        <div className="hero-media-layer" aria-hidden="true">
          <img
            className="hero-image"
            src="/assets/background.webp"
            alt="Workspace background"
            fetchpriority="high"
          />
          <div className="hero-overlay" />
        </div>
        <div className="hero-grid">
          <div className="hero-copy-block">
            <h1>
              Rag application <br />
              <span className="hero-your-word">
                for your <span key={currentWord} className="typed-word">{currentWord}</span>
              </span>
            </h1>
            <p className="hero-copy">
              Connect, process, and query your knowledge base in one seamless, high-performance interface.
              Engineered for speed, precision, and absolute clarity.
            </p>
            <div className="hero-actions">
              <Link to="/data" className="btn-primary-solid">
                Get Started <ArrowRight size={15} />
              </Link>
              <Link to="/docs" className="btn-glass">
                View Documentation
              </Link>
            </div>
          </div>

          {/* Interactive Workplace Card directly below [Get Started] */}
          <div id="chat-demo" className="hero-workplace-container">
            <Workplace isHeroEmbed />
          </div>
        </div>
      </div>
    </section>
  )
}
