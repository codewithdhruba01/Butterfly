import React from 'react'
import { Link } from 'react-router-dom'
import { Database, FolderSync, FileText, ArrowUp, ArrowRight } from 'lucide-react'
import KnowledgeSources from '../KnowledgeSources/KnowledgeSources.jsx'
import './prompt-band.css'

export default function PromptBand() {
  return (
    <section className="prompt-band" data-nav-theme="dark">
      <div className="prompt-card">
        <p>
          Crafting intelligent retrieval experiences that blend speed, clarity, and purpose.
          Every query is designed to surface your knowledge effectively while maintaining precision and simplicity.
        </p>
        <div className="prompt-tags">
          <span><Database size={12} /> Data Processing</span>
          <span><FolderSync size={12} /> Knowledge Base</span>
          <span><FileText size={12} /> Document Q&A</span>
          <span><ArrowUp size={12} /> Analytics</span>
        </div>
        <div className="prompt-actions">
          <button type="button" className="language-pill">English</button>
          <Link to="/data" className="generate-pill">
            Generate <ArrowRight size={14} />
          </Link>
        </div>
      </div>
      <p className="built-label">Built for your</p>
      <KnowledgeSources />
    </section>
  )
}
