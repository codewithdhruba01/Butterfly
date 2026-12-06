import {
  ArrowUp,
  FileText,
  SlidersHorizontal,
} from 'lucide-react'
import './context-section.css'

export default function ContextSection() {
  return (
    <section
      id="context"
      className="context-section"
      data-nav-theme="dark"
      aria-labelledby="context-heading"
    >
      <div className="context-inner">
        {/* Top-left scribble mark & 2-line heading */}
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

        {/* Center Butterfly Hub + Dashed Tree Connectors + 4 Window Cards */}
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

          <svg
            className="context-tree-svg"
            viewBox="0 0 1120 96"
            preserveAspectRatio="none"
          >
            {/* Outer left branch (6px above logo center) -> Card 1 center (134) */}
            <path
              d="M532 22 H150 Q134 22 134 38 V96"
              className="context-branch-path"
            />
            {/* Inner left branch (6px below logo center) -> Card 2 center (418) */}
            <path
              d="M532 34 H434 Q418 34 418 50 V96"
              className="context-branch-path"
            />
            {/* Inner right branch (6px below logo center) -> Card 3 center (702) */}
            <path
              d="M588 34 H686 Q702 34 702 50 V96"
              className="context-branch-path"
            />
            {/* Outer right branch (6px above logo center) -> Card 4 center (986) */}
            <path
              d="M588 22 H970 Q986 22 986 38 V96"
              className="context-branch-path"
            />
          </svg>

          <div className="context-cards-grid">
            {/* Card 1: Butterfly Chat */}
            <div className="context-win-card context-card-chat">
              <div className="context-win-surface context-surface-ocean">
                <div className="context-win-bar">
                  <div className="context-win-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="context-win-title">Butterfly chat</span>
                </div>

                <div className="context-card-chat-body">
                  <div className="context-chat-glow" />
                  <div className="context-chat-prompt-box">
                    <p className="context-chat-placeholder">
                      What can Butterfly find today?
                    </p>
                    <div className="context-chat-prompt-footer">
                      <div className="context-chat-mini-icons">
                        <SlidersHorizontal size={13} strokeWidth={1.8} />
                        <FileText size={13} strokeWidth={1.8} />
                      </div>
                      <span className="context-send-square">
                        <ArrowUp size={12} strokeWidth={2.4} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: RAG Pipeline Architecture */}
            <div className="context-win-card context-card-terminal">
              <div className="context-win-surface context-surface-ember">
                <div className="context-win-bar">
                  <div className="context-win-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="context-win-title">rag — pipeline</span>
                </div>

                <div className="context-card-rag-body">
                  {/* Stage 1: Query + 500t Chunks */}
                  <div className="context-rag-node is-entry">
                    <span className="context-rag-dot" />
                    <span>Query &amp; 500t Chunks</span>
                  </div>

                  {/* Split Connector: 1 -> 2 */}
                  <svg className="context-rag-connector" viewBox="0 0 220 18" preserveAspectRatio="none">
                    <path d="M110 0 V7 H54 V18 M110 7 H166 V18" />
                  </svg>

                  {/* Stage 2: Parallel Hybrid Retrieval */}
                  <div className="context-rag-split">
                    <div className="context-rag-node is-branch">
                      <strong>ChromaDB</strong>
                      <span>Dense Vector</span>
                    </div>
                    <div className="context-rag-node is-branch">
                      <strong>BM25</strong>
                      <span>Keyword</span>
                    </div>
                  </div>

                  {/* Merge Connector: 2 -> 1 */}
                  <svg className="context-rag-connector" viewBox="0 0 220 18" preserveAspectRatio="none">
                    <path d="M54 0 V10 H166 V0 M110 10 V18" />
                  </svg>

                  {/* Stage 3: RRF Fusion + Cross-Encoder Rerank */}
                  <div className="context-rag-node is-rerank">
                    <span>RRF (k=60)</span>
                    <span className="context-rag-arrow">→</span>
                    <span>Cross-Encoder</span>
                  </div>

                  {/* Connector: Rerank -> Output */}
                  <svg className="context-rag-connector is-short" viewBox="0 0 220 12" preserveAspectRatio="none">
                    <path d="M110 0 V12" />
                  </svg>

                  {/* Stage 4: Context + LLM + Citations (SSE) */}
                  <div className="context-rag-output">
                    <span className="context-rag-output-text">LLM + Citations</span>
                    <span className="context-rag-sse-badge">SSE</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3: Knowledge Base — Database Retrieval Flow */}
            <div className="context-win-card context-card-kb">
              <div className="context-win-surface context-surface-sage">
                <div className="context-win-bar">
                  <div className="context-win-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="context-win-title">Knowledge Base</span>
                </div>

                <div className="context-card-kb-body">
                  {/* Step 1: Tenant-Scoped Filter */}
                  <div className="context-kb-scope-pill">
                    <span className="context-kb-lock-dot" />
                    <span>where: &#123; user_id &#125;</span>
                  </div>

                  {/* Split Connector -> SQL DB & ChromaDB */}
                  <svg className="context-rag-connector" viewBox="0 0 220 18" preserveAspectRatio="none">
                    <path d="M110 0 V7 H54 V18 M110 7 H166 V18" />
                  </svg>

                  {/* Step 2: Dual Database Query */}
                  <div className="context-rag-split">
                    <div className="context-rag-node is-branch">
                      <strong>SQL DB</strong>
                      <span>Source Meta</span>
                    </div>
                    <div className="context-rag-node is-branch">
                      <strong>ChromaDB</strong>
                      <span>384d Vectors</span>
                    </div>
                  </div>

                  {/* Merge Connector -> Verified Rows */}
                  <svg className="context-rag-connector" viewBox="0 0 220 18" preserveAspectRatio="none">
                    <path d="M54 0 V10 H166 V0 M110 10 V18" />
                  </svg>

                  {/* Step 3: Tenant Check + Top-K Output */}
                  <div className="context-rag-output">
                    <span className="context-rag-output-text">Top-K Docs + Meta</span>
                    <span className="context-kb-scope-badge">SCOPED</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 4: Live Web & MCP Search Retrieval Flow */}
            <div className="context-win-card context-card-web">
              <div className="context-win-surface context-surface-dusk">
                <div className="context-win-bar">
                  <div className="context-win-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="context-win-title">Live Web &amp; AI</span>
                </div>

                <div className="context-card-rag-body">
                  {/* Step 1: MCP Search Tool Call */}
                  <div className="context-kb-scope-pill">
                    <span className="context-rag-dot" />
                    <span>MCP: web_search</span>
                  </div>

                  {/* Split Connector -> DuckDuckGo & Tavily */}
                  <svg className="context-rag-connector" viewBox="0 0 220 18" preserveAspectRatio="none">
                    <path d="M110 0 V7 H54 V18 M110 7 H166 V18" />
                  </svg>

                  {/* Step 2: Search Providers */}
                  <div className="context-rag-split">
                    <div className="context-rag-node is-branch">
                      <strong>DuckDuckGo</strong>
                      <span>HTML / DDGS</span>
                    </div>
                    <div className="context-rag-node is-branch">
                      <strong>Tavily</strong>
                      <span>API Fallback</span>
                    </div>
                  </div>

                  {/* Merge Connector -> Snippet Parser */}
                  <svg className="context-rag-connector" viewBox="0 0 220 18" preserveAspectRatio="none">
                    <path d="M54 0 V10 H166 V0 M110 10 V18" />
                  </svg>

                  {/* Step 3: Clean Snippets & URLs */}
                  <div className="context-rag-node is-rerank">
                    <span>Extract URLs &amp; Snippets</span>
                  </div>

                  {/* Connector -> Output */}
                  <svg className="context-rag-connector is-short" viewBox="0 0 220 12" preserveAspectRatio="none">
                    <path d="M110 0 V12" />
                  </svg>

                  {/* Step 4: Grounded Web Output */}
                  <div className="context-rag-output">
                    <span className="context-rag-output-text">Live Web Context</span>
                    <span className="context-kb-scope-badge">MCP</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
