import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import './integration-cta.css'

export default function IntegrationCTA() {
  return (
    <section className="cta-section integration-cta-section" data-nav-theme="dark">
      <div className="integration-cta-container">
        <h2 className="integration-cta-title">All types of integration</h2>
        <p className="integration-cta-subtitle">Connect your favourite apps and services easily</p>

        <div className="integration-capsule-wrapper" aria-label="Integrated apps and services">
          <div className="integration-capsule">
            {/* 1. Subtle outline circle */}
            <div className="integration-circle circle-faint" aria-hidden="true" />

            {/* 2. Vercel */}
            <div className="integration-circle" title="Vercel">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="#ffffff" aria-hidden="true">
                <path d="M12 2L2 19.7778H22L12 2Z" />
              </svg>
            </div>

            {/* 3. OpenAI */}
            <div className="integration-circle" title="OpenAI / ChatGPT">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="#ffffff" aria-hidden="true">
                <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.8956zm16.0993 3.8558L12.5973 8.3829l2.0201-1.1686a.0758.0758 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.4021-.6812zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.006 9.2298V6.8974a.0662.0662 0 0 1 .0332-.0615l4.8402-2.796A4.504 4.504 0 0 1 20.4508 8.7283zm-10.463 3.619l-2.6738-1.543 2.6738-1.5383 2.6738 1.5383-2.6738 1.543z" />
              </svg>
            </div>

            {/* 4. Supabase */}
            <div className="integration-circle" title="Supabase">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="#3ECF8E" aria-hidden="true">
                <path d="M21.362 9.354H12V.396a.396.396 0 0 0-.716-.233L.803 13.916a.396.396 0 0 0 .319.638H10.5v8.958a.396.396 0 0 0 .716.233l10.481-13.754a.396.396 0 0 0-.335-.637z" />
              </svg>
            </div>

            {/* 5. GitHub */}
            <div className="integration-circle" title="GitHub">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="#ffffff" aria-hidden="true">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
            </div>

            {/* 6. Notion */}
            <div className="integration-circle" title="Notion">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
                <path fill="#ffffff" d="M4.459 4.208c.746.606 1.026.56 2.428.466l11.233-.84c.373 0 .186-.373.093-.466L16.417 1.87c-.56-.466-1.306-.84-2.428-.746L2.686 2.057c-.466.093-.56.466-.373.746l2.146 1.405zm.933 3.642v12.51c0 .84.466 1.12 1.306 1.027l12.449-.747c.84-.093 1.026-.653 1.026-1.306V6.823c0-.653-.28-1.026-.933-.933L5.858 6.823c-.746.093-.466.56-.466 1.027zm11.513.747c.093.466 0 .933-.466 1.026l-.84.467v8.217c-.466.28-.933.466-1.306.466-.653 0-.933-.186-1.493-.84l-4.203-6.63v6.349l1.4.374c.093.373-.093.84-.56.84l-3.363.187c-.093-.467.094-.934.56-1.027l1.027-.28V9.81l-1.306-.187c-.093-.466.186-.933.746-.933l3.55-.28 4.296 6.537V9.437l-1.213-.187c-.094-.467.28-.934.746-.934l3.17-.187z" />
              </svg>
            </div>

            {/* 7. Gmail */}
            <div className="integration-circle" title="Gmail">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path fill="#EA4335" d="M4.5 4h15c.8 0 1.5.4 1.9 1L12 12.8 2.6 5c.4-.6 1.1-1 1.9-1z" />
                <path fill="#4285F4" d="M22 6.5v11c0 1.4-1.1 2.5-2.5 2.5H17v-8l5-3.8z" />
                <path fill="#34A853" d="M2 6.5v11C2 18.9 3.1 20 4.5 20H7v-8L2 8.2v-1.7z" />
                <path fill="#FBBC05" d="M7 12v8h10v-8L12 15.8z" />
              </svg>
            </div>

            {/* 8. Google Maps */}
            <div className="integration-circle" title="Google Maps">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path fill="#4285F4" d="M12 2C8.13 2 5 5.13 5 9c0 3.32 1.83 6.25 4.5 7.8L12 22l2.5-5.2c2.67-1.55 4.5-4.48 4.5-7.8 0-3.87-3.13-7-7-7z" />
                <path fill="#EA4335" d="M12 2C9.4 2 7.15 3.4 6 5.5l3.5 2.9C10.1 7.5 11 7 12 7c1.66 0 3 1.34 3 3 0 .44-.1.85-.27 1.21L18.2 13C18.7 11.8 19 10.4 19 9c0-3.87-3.13-7-7-7z" />
                <path fill="#FBBC04" d="M6 5.5C5.37 6.55 5 7.73 5 9c0 2.22 1.05 4.19 2.68 5.46L12 22l-2.5-5.2C7.3 15.6 6 13.5 6 11.2c0-1.99.73-3.83 2-5.2L6 5.5z" />
                <path fill="#34A853" d="M12 22l2.5-5.2c1.63-1.27 2.68-3.24 2.68-5.46 0-.46-.06-.9-.18-1.34L13.5 12.8C13.8 13.5 13.3 14 12.5 14H11v4l1 4z" />
                <circle cx="12" cy="9.5" r="2.2" fill="#FFFFFF" />
              </svg>
            </div>

            {/* 9. Next / Node / Linear */}
            <div className="integration-circle" title="Integrations">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
                <path d="M6 19V7a2 2 0 0 1 2-2h4a4 4 0 0 1 4 4v10M16 10a4 4 0 0 1 4 4v5" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            {/* 10. Subtle outline circle */}
            <div className="integration-circle circle-faint" aria-hidden="true" />
          </div>
        </div>

        <div className="cta-actions">
          <Link to="/plugins" className="cta-integration-btn">
            See all integration <ArrowUpRight size={17} strokeWidth={2.4} />
          </Link>
        </div>
      </div>
    </section>
  )
}
