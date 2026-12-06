import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Code2 } from 'lucide-react'
import './services.css'

const INDEXED_SOURCES = [
  {
    id: '#SRC-482',
    name: 'Architecture_Spec.pdf',
    origin: 'Local PDF upload',
    chunks: 148,
    status: 'Indexed',
    statusTone: 'ok',
    score: '99.4%',
  },
  {
    id: '#SRC-481',
    name: 'Product_Roadmap.docx',
    origin: 'Google Drive sync',
    chunks: 94,
    status: 'Indexing',
    statusTone: 'pending',
    score: '97.8%',
  },
  {
    id: '#SRC-480',
    name: 'docs.butterfly.ai/api',
    origin: 'Web crawler',
    chunks: 216,
    status: 'Synced',
    statusTone: 'synced',
    score: '96.2%',
  },
  {
    id: '#SRC-479',
    name: 'Q4_Vision_Deck.pptx',
    origin: 'OCR pipeline',
    chunks: 62,
    status: 'Cached',
    statusTone: 'cached',
    score: '94.5%',
  },
  {
    id: '#SRC-478',
    name: 'Release_Runbook.md',
    origin: 'Workspace notes',
    chunks: 41,
    status: 'Indexed',
    statusTone: 'synced',
    score: '98.1%',
  },
]

const UPLOAD_DOCS = [
  { ext: 'DOCX', size: '3.2 MB', slot: 'far-left' },
  { ext: 'PNG', size: '4.1 MB', slot: 'mid-left' },
  { ext: 'PDF', size: '2.6 MB', slot: 'mid-right' },
  { ext: 'PPTX', size: '1.8 MB', slot: 'far-right' },
]

const QUEUE_ITEMS = [
  {
    title: 'Release_Runbook.md',
    meta: '14 chunks · top match',
    badge: '0.96',
    initials: ['VE', 'BM'],
    thumb: 'doc',
  },
  {
    title: 'Image & Pixel Verify',
    meta: '300 DPI OCR & region check',
    badge: 'px · OK',
    initials: ['PX', 'VS'],
    thumb: 'image',
  },
  {
    title: 'Drive Sync Archive',
    meta: 'OCR & PDF vectors',
    badge: '768d',
    initials: ['[1]', '[2]', '[3]'],
    thumb: 'doc',
  },
  {
    title: 'Citation Grounding',
    meta: 'Faithfulness & source check',
    badge: '99.2%',
    initials: ['RF', 'OK'],
    thumb: 'verify',
  },
]

const RULER_TICKS = Array.from({ length: 42 }, (_, idx) => idx)

function SourcesTableVisual() {
  return (
    <div className="bento-stage bento-stage-ocean" aria-hidden="true">
      <div className="bento-stage-kicker">
        <ArrowUpRight size={14} strokeWidth={2.1} />
        <span>Sources</span>
      </div>

      <div className="bento-table-sheet">
        <div className="bento-table-top">
          <div>
            <h4>Recent sources</h4>
            <span>Synced 2 mins ago</span>
          </div>
          <span className="bento-view-all-pill">View all</span>
        </div>

        <div className="bento-table-wrap">
          <table className="bento-sources-table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Document</th>
                <th className="col-chunks">Chunks</th>
                <th>Status</th>
                <th className="col-match">Match</th>
              </tr>
            </thead>
            <tbody>
              {INDEXED_SOURCES.map((row) => (
                <tr key={row.id}>
                  <td className="col-id">{row.id}</td>
                  <td>
                    <div className="table-doc-name">{row.name}</div>
                    <div className="table-doc-origin">{row.origin}</div>
                  </td>
                  <td className="col-chunks">{row.chunks}</td>
                  <td>
                    <span className={`table-status-pill tone-${row.statusTone}`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="col-match">{row.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function PipelineDiffVisual() {
  return (
    <div className="bento-stage bento-stage-sage" aria-hidden="true">
      <div className="bento-diff-card">
        <div className="bento-diff-header">
          <Code2 size={14} strokeWidth={2} />
          <span>retrieval/pipeline.json</span>
        </div>

        <div className="bento-diff-code">
          <div className="diff-line">
            <span className="diff-ln">12</span>
            <span className="diff-marker" />
            <code>&quot;retrieval&quot;: &#123;</code>
          </div>
          <div className="diff-line is-removed">
            <span className="diff-ln">13</span>
            <span className="diff-marker">-</span>
            <code>  &quot;mode&quot;: &quot;keyword_only&quot;,</code>
          </div>
          <div className="diff-line is-added">
            <span className="diff-ln">14</span>
            <span className="diff-marker">+</span>
            <code>  &quot;mode&quot;: &quot;hybrid_rrf&quot;,</code>
          </div>
          <div className="diff-line">
            <span className="diff-ln">15</span>
            <span className="diff-marker" />
            <code>&#125;,</code>
          </div>
        </div>
      </div>
    </div>
  )
}

function UploadDocumentsVisual() {
  return (
    <div className="bento-stage bento-stage-docs" aria-hidden="true">
      <div className="upload-fan-group">
        {UPLOAD_DOCS.map((doc) => (
          <div key={doc.ext} className={`upload-fan-card slot-${doc.slot}`}>
            <span className="upload-fan-ext">{doc.ext}</span>
            <div className="upload-fan-lines">
              <span className="line-wide" />
              <span className="line-mid" />
              <span className="line-short" />
            </div>
            <span className="upload-fan-size">{doc.size}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function CitationQueueVisual() {
  return (
    <div className="bento-stage bento-stage-ember" aria-hidden="true">
      <div className="queue-top-bar">
        <span>Verification queue</span>
        <span>6 checks</span>
      </div>

      <div className="queue-meter-card">
        <div className="queue-ruler-labels">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
        <div className="queue-ruler-bars">
          {RULER_TICKS.map((tick) => (
            <span
              key={tick}
              className={`ruler-tick ${tick < 26 ? 'is-gold' : tick < 38 ? 'is-dark' : 'is-dim'}`}
            />
          ))}
        </div>

        <div className="queue-featured-row">
          <div>
            <strong>Architecture_Spec.pdf</strong>
            <span>Vector + BM25 (just now)</span>
            <div className="queue-avatar-chips">
              <span className="chip-sky">VE</span>
              <span className="chip-amber">BM</span>
            </div>
          </div>
          <span className="queue-badge-review">Reranked</span>
        </div>
      </div>

      <div className="queue-stack-list">
        {QUEUE_ITEMS.map((item) => (
          <div key={item.title} className="queue-item-card">
            <div className={`queue-doc-thumb is-${item.thumb}`}>
              {item.thumb === 'image' ? (
                <>
                  <span className="thumb-sun" />
                  <span className="thumb-hill" />
                </>
              ) : item.thumb === 'verify' ? (
                <>
                  <span className="thumb-badge-dot" />
                  <span />
                  <span className="short" />
                </>
              ) : (
                <>
                  <span />
                  <span />
                  <span />
                  <span className="short" />
                </>
              )}
            </div>
            <div className="queue-item-body">
              <div className="queue-item-top">
                <strong>{item.title}</strong>
                <span className="queue-version-pill">{item.badge}</span>
              </div>
              <span className="queue-item-meta">{item.meta}</span>
              <div className="queue-mini-badges">
                {item.initials.map((label, idx) => (
                  <span key={label} className={`mini-badge tone-${idx % 3}`}>
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="queue-ready-card">
        <strong>Grounded answer is ready</strong>
        <span>4 of 4 checks verified</span>
        <div className="queue-progress-track">
          <div className="queue-progress-fill" />
        </div>
        <div className="queue-ready-actions">
          <span className="queue-btn-primary">Cite sources</span>
          <span className="queue-btn-ghost">Inspect chunks</span>
        </div>
      </div>
    </div>
  )
}

export default function ServicesSection() {
  const reduceMotion = useReducedMotion()

  const cardMotion = (delay = 0) => (
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.18 },
          transition: { duration: 0.45, delay },
        }
  )

  return (
    <section id="services" className="services-section" data-nav-theme="dark" aria-labelledby="services-title">
      <div className="services-container">
        <div className="services-header">
          <h2 id="services-title" className="services-title">
            Knowledge that retrieves as fast as you ask
          </h2>
        </div>

        <div className="services-bento-grid">
          <div className="services-bento-left">
            <motion.article className="bento-service-card" {...cardMotion(0)}>
              <SourcesTableVisual />
              <div className="bento-card-copy">
                <h3>Query every indexed source</h3>
                <p>
                  Connect PDFs, Google Drive folders, and web URLs into your private Chroma vector index with chunk-level lineage.
                </p>
              </div>
            </motion.article>

            <div className="services-bento-bottom-row">
              <motion.article className="bento-service-card" {...cardMotion(0.08)}>
                <PipelineDiffVisual />
                <div className="bento-card-copy">
                  <h3>Hybrid search that never drifts</h3>
                  <p>
                    Pair dense semantic embeddings with sparse BM25 matching and Reciprocal Rank Fusion.
                  </p>
                </div>
              </motion.article>

              <motion.article className="bento-service-card" {...cardMotion(0.12)}>
                <UploadDocumentsVisual />
                <div className="bento-card-copy">
                  <h3>Upload any document</h3>
                  <p>
                    Drop PDF, DOCX, PPTX, or images directly for OCR, chunking, and private indexing.
                  </p>
                </div>
              </motion.article>
            </div>
          </div>

          <div className="services-bento-right">
            <motion.article className="bento-service-card bento-service-card-tall" {...cardMotion(0.14)}>
              <CitationQueueVisual />
              <div className="bento-card-copy">
                <h3>Every citation in one queue</h3>
                <p>
                  See which documents matched, verify chunk scores, and stream grounded responses backed by inline evidence.
                </p>
              </div>
            </motion.article>
          </div>
        </div>
      </div>
    </section>
  )
}
