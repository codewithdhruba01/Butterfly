import {
  CheckCircle2,
  ChevronDown,
  FileText,
  PanelRight,
  Search,
  Sparkles,
  SquarePen,
  X,
} from 'lucide-react'
import './feature-section.css'

const SUGGESTED_ACTIONS = [
  {
    id: 'summarize',
    label: 'Summarize indexed sources',
    icon: Sparkles,
  },
  {
    id: 'search',
    label: 'Search across Drive & web',
    icon: Search,
  },
  {
    id: 'verify',
    label: 'Verify claims with citations',
    icon: CheckCircle2,
  },
]

const BUTTERFLY_FEATURES = [
  'Hybrid BM25 + Vector Search',
  'Cross-Encoder Reranking',
  'Gemini Vision OCR & PDF',
  'Strict Citation Grounding',
]

export default function FeatureSection() {
  return (
    <section
      id="workflow"
      className="feature-showcase-section"
      data-nav-theme="dark"
      aria-labelledby="workflow-heading"
    >
      <div className="feature-stage">
        <h2 id="workflow-heading" className="feature-stage-title">
          Ground answers on knowledge
          <br />
          that cites every source
        </h2>

        <div className="feature-stage-grid">
          {/* Left / Center: Overlapping Document Card + AI Chat Window */}
          <div className="feature-mockup-cluster" aria-hidden="true">
            {/* Back Document Card */}
            <div className="feature-back-doc">
              <div className="feature-doc-cube">
                <svg viewBox="0 0 48 48" width="54" height="54" fill="none" aria-hidden="true">
                  {/* Top face */}
                  <path
                    d="M7 12.5L26 6.5L41 12L21.5 18L7 12.5Z"
                    fill="#ffffff"
                    stroke="#050506"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  {/* Left bevel spine */}
                  <path
                    d="M7 12.5V35.5L14 41.5V16.5L7 12.5Z"
                    fill="#e4e4e7"
                    stroke="#050506"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  {/* Front document face */}
                  <path
                    d="M14 16.5L41 12V36L14 41.5V16.5Z"
                    fill="#ffffff"
                    stroke="#050506"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  {/* Bold B mark matching Notion cube weight */}
                  <path
                    d="M22.5 21.5H28.5C30.4 21.5 31.8 22.7 31.8 24.4C31.8 25.6 31 26.5 29.8 26.9C31.3 27.3 32.3 28.4 32.3 30C32.3 32 30.7 33.4 28.5 33.4H22.5V21.5Z"
                    stroke="#050506"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M22.5 27.2H29.4"
                    stroke="#050506"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className="feature-back-doc-title">Architecture.pdf</div>
            </div>

            {/* Front Floating AI Chat Card */}
            <div className="feature-chat-window">
              <div className="feature-chat-topbar">
                <div className="feature-chat-thread-trigger">
                  <span>New Butterfly chat</span>
                  <ChevronDown size={13} strokeWidth={2} />
                </div>
                <div className="feature-chat-win-controls">
                  <SquarePen size={13} strokeWidth={1.8} />
                  <PanelRight size={13} strokeWidth={1.8} />
                  <X size={13} strokeWidth={1.8} />
                </div>
              </div>

              <div className="feature-chat-body">
                <div className="feature-chat-avatar">
                  <img
                    src="/butterflylogo.png"
                    alt=""
                    className="feature-chat-avatar-logo"
                    draggable={false}
                  />
                </div>

                <p className="feature-chat-greeting">How can I help you today?</p>

                <ul className="feature-chat-suggestions">
                  {SUGGESTED_ACTIONS.map((action) => {
                    const Icon = action.icon
                    return (
                      <li key={action.id} className="feature-chat-suggestion-item">
                        <Icon size={14} strokeWidth={1.85} />
                        <span>{action.label}</span>
                      </li>
                    )
                  })}
                </ul>

                <div className="feature-chat-composer">
                  <div className="feature-chat-chips">
                    <span className="feature-composer-at">@</span>
                    <span className="feature-composer-file-chip">
                      <FileText size={11} strokeWidth={2} />
                      <span>Architecture.pdf</span>
                    </span>
                  </div>
                  <p className="feature-composer-placeholder">
                    Ask, search, or verify anything...
                  </p>
                </div>
              </div>

              <div className="feature-chat-bottom-fade" />
            </div>

            <div className="feature-cluster-bottom-fade" />
          </div>

          {/* Right Column: Editorial Summary + Feature List */}
          <div className="feature-aside-copy">
            <p className="feature-aside-lead">
              <strong>Butterfly powers</strong>{' '}
              <span>
                retrieval-first conversations grounded in your documents and web sources.
              </span>
            </p>

            <div className="feature-aside-list-block">
              <p className="feature-aside-label">Features</p>
              <ul className="feature-aside-list">
                {BUTTERFLY_FEATURES.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
