import {
  Check,
  Cpu,
  Database,
  Globe,
  Layers,
  Link2,
  Search,
  Sparkles,
} from 'lucide-react'
import './context-section.css'

const CONTEXT_CARD_HEADERS = {
  chat: { className: 'context-card-chat', surface: 'context-surface-ocean', title: 'Butterfly chat' },
  rag: { className: 'context-card-terminal', surface: 'context-surface-ember', title: 'rag — pipeline' },
  web: { className: 'context-card-web', surface: 'context-surface-dusk', title: 'Live Web & AI' },
}

function ContextWindowFrame({ meta, children }) {
  return (
    <div className={`context-win-card ${meta.className}`}>
      <div className={`context-win-surface ${meta.surface}`}>
        <div className="context-win-bar">
          <div className="context-win-dots">
            <span />
            <span />
            <span />
          </div>
          <span className="context-win-title">{meta.title}</span>
        </div>
        {children}
      </div>
    </div>
  )
}

export default function ContextSection() {
  return (
    <section
      id="context"
      className="context-section"
      data-nav-theme="dark"
      aria-labelledby="context-heading"
    >
      <div className="context-inner">
        <div className="context-header">
          <svg
            className="context-scribble"
            viewBox="0 0 64 44"
            width="52"
            height="36"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 28C14 14 24 6 28 10C32 14 16 26 22 30C28 34 42 12 48 16C53 19.5 34 33 42 37C47 39.5 55 32 58 26"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <h2 id="context-heading" className="context-title">
            The context layer for
            <br />
            sources you already use
          </h2>
        </div>

        <div className="context-diagram" aria-hidden="true">
          <div className="context-hub-row">
            <div className="context-hub-badge">
              <img
                src="/butterflylogo.png"
                alt=""
                className="context-hub-logo"
                draggable={false}
              />
            </div>
          </div>

          {/* 3 symmetrical dashed branches matching 3 equal cards (centers: 180, 560, 940 in 1120px) */}
          <svg
            className="context-tree-svg"
            viewBox="0 0 1120 96"
            preserveAspectRatio="none"
          >
            <path d="M532 28 H196 Q180 28 180 44 V96" className="context-branch-path" />
            <path d="M560 56 V96" className="context-branch-path" />
            <path d="M588 28 H924 Q940 28 940 44 V96" className="context-branch-path" />
          </svg>

          <div className="context-cards-grid">
            {/* Card 1: Prompt -> Verified Source Check -> Grounded Answer with [1] [2] Citations */}
            <ContextWindowFrame meta={CONTEXT_CARD_HEADERS.chat}>
              <div className="context-stage context-stage-chat">
                <div className="context-prompt-node">
                  <div className="context-prompt-kicker">
                    <span className="context-mini-badge">U</span>
                    <span>User asked</span>
                  </div>
                  <p className="context-prompt-text">What cut our Q4 latency?</p>
                  <span className="context-port is-bottom" />
                </div>

                <svg className="context-straight-wire" viewBox="0 0 20 16" preserveAspectRatio="none">
                  <path d="M10 0 V16" />
                </svg>

                <div className="context-verify-strip">
                  <span className="context-port is-top" />
                  <div className="context-verify-left">
                    <span className="context-node-icon is-emerald">
                      <Database size={12} strokeWidth={2.1} />
                    </span>
                    <div className="context-node-copy">
                      <strong>Supabase pgvector</strong>
                      <span>223 chunks · 28ms</span>
                    </div>
                  </div>
                  <Check size={13} strokeWidth={2.2} className="context-check-mark" />
                  <span className="context-port is-bottom" />
                </div>

                <svg className="context-straight-wire" viewBox="0 0 20 16" preserveAspectRatio="none">
                  <path d="M10 0 V16" />
                </svg>

                <div className="context-answer-node">
                  <span className="context-port is-top" />
                  <div className="context-answer-head">
                    <div className="context-answer-title">
                      <span className="context-node-icon is-brand">
                        <img src="/butterflylogo.png" alt="" />
                      </span>
                      <strong>Answer</strong>
                    </div>
                    <span className="context-writing-tag">Writing</span>
                  </div>
                  <p className="context-answer-body">
                    HNSW indexing dropped lookup to 28ms <span className="context-cite-chip">1</span> and Gemini
                    REST embeddings cut container RAM by 70% <span className="context-cite-chip">2</span>.
                  </p>
                </div>
              </div>
            </ContextWindowFrame>

            {/* Card 2: Horizontal Left-to-Right Hub-and-Spoke Matrix */}
            <ContextWindowFrame meta={CONTEXT_CARD_HEADERS.rag}>
              <div className="context-stage context-stage-rag">
                <div className="context-horiz-hub">
                  <div className="context-left-spokes">
                    <div className="context-spoke-node">
                      <span className="context-node-icon is-emerald">
                        <Database size={12} strokeWidth={2.1} />
                      </span>
                      <div className="context-node-copy">
                        <strong>pgvector</strong>
                        <span>768d cosine</span>
                      </div>
                      <span className="context-port is-right" />
                    </div>

                    <div className="context-spoke-node">
                      <span className="context-node-icon is-orange">
                        <Search size={12} strokeWidth={2.1} />
                      </span>
                      <div className="context-node-copy">
                        <strong>BM25</strong>
                        <span>Sparse index</span>
                      </div>
                      <span className="context-port is-right" />
                    </div>
                  </div>

                  <svg className="context-horiz-wire" viewBox="0 0 28 124" preserveAspectRatio="none">
                    <path d="M0 28 H9 Q14 28 14 34 V44 Q14 50 19 50 H28" />
                    <path d="M0 96 H9 Q14 96 14 90 V80 Q14 74 19 74 H28" />
                  </svg>

                  <div className="context-stack-card">
                    <span className="context-port is-left-upper" />
                    <span className="context-port is-left-lower" />
                    <div className="context-stack-row is-head">
                      <div className="context-stack-left">
                        <span className="context-node-icon is-amber">
                          <Layers size={12} strokeWidth={2.1} />
                        </span>
                        <strong className="context-stack-brand">Hybrid RAG</strong>
                      </div>
                      <span className="context-stack-status">
                        <Check size={11} strokeWidth={2.4} />
                        <span>RRF k=60</span>
                      </span>
                    </div>
                    <div className="context-stack-row">
                      <div className="context-stack-left">
                        <span className="context-row-icon is-indigo">
                          <Cpu size={11} strokeWidth={2} />
                        </span>
                        <span className="context-row-label">Gemini Embed</span>
                      </div>
                      <span className="context-stack-meta">REST</span>
                    </div>
                    <div className="context-stack-row">
                      <div className="context-stack-left">
                        <span className="context-row-icon is-teal">
                          <Sparkles size={11} strokeWidth={2} />
                        </span>
                        <span className="context-row-label">Top-K Stream</span>
                      </div>
                      <span className="context-stack-meta">SSE</span>
                    </div>
                  </div>
                </div>
              </div>
            </ContextWindowFrame>

            {/* Card 3: Stepped Cascade Waterfall (Web Search -> URL Extract -> Verified Context) */}
            <ContextWindowFrame meta={CONTEXT_CARD_HEADERS.web}>
              <div className="context-stage context-stage-web">
                <div className="context-cascade-row is-left">
                  <div className="context-cascade-node">
                    <span className="context-node-icon is-sky">
                      <Globe size={12} strokeWidth={2.1} />
                    </span>
                    <div className="context-node-copy">
                      <strong>DuckDuckGo</strong>
                      <span>Live web index</span>
                    </div>
                    <span className="context-port is-bottom-right" />
                  </div>
                </div>

                <svg className="context-step-wire" viewBox="0 0 220 22" preserveAspectRatio="none">
                  <path d="M108 0 V6 Q108 11 114 11 H139 Q145 11 145 16 V22" />
                </svg>

                <div className="context-cascade-row is-right">
                  <div className="context-cascade-node">
                    <span className="context-port is-top-center" />
                    <span className="context-node-icon is-rose">
                      <Link2 size={12} strokeWidth={2.1} />
                    </span>
                    <div className="context-node-copy">
                      <strong>URL Reader</strong>
                      <span>Extract clean text</span>
                    </div>
                    <span className="context-port is-bottom-left" />
                  </div>
                </div>

                <svg className="context-step-wire" viewBox="0 0 220 22" preserveAspectRatio="none">
                  <path d="M112 0 V6 Q112 11 106 11 H85 Q79 11 79 16 V22" />
                </svg>

                <div className="context-cascade-row is-left">
                  <div className="context-cascade-node is-output">
                    <span className="context-port is-top-center" />
                    <span className="context-node-icon is-indigo">
                      <Sparkles size={12} strokeWidth={2.1} />
                    </span>
                    <div className="context-node-copy">
                      <strong>Web Context</strong>
                      <span>Verified citation URLs</span>
                    </div>
                    <span className="context-live-badge">LIVE</span>
                  </div>
                </div>
              </div>
            </ContextWindowFrame>
          </div>
        </div>
      </div>
    </section>
  )
}
