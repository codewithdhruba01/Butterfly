import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  FileCode,
  FileText,
  Globe,
  Layers,
  Search,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import './services.css'

/* Card 1: Multi-Source Data Ingestion */
function IngestionVisual() {
  return (
    <div className="ingestion-canvas-wrap">
      <div className="ingestion-stream-header">
        <span className="stream-badge"><Zap size={11} /> Unified Data Stream</span>
        <span className="stream-rate">850 tokens/s</span>
      </div>

      <div className="ingestion-pipeline">
        <div className="ingestion-sources-list">
          <div className="ingest-file-chip active">
            <img src="/icons/pdf.png" alt="PDF" className="chip-icon" />
            <span className="chip-name">Handbook.pdf</span>
            <span className="chip-status">Parsed</span>
          </div>
          <div className="ingest-file-chip">
            <img src="/icons/Gdrive.png" alt="Google Drive" className="chip-icon" />
            <span className="chip-name">Google Drive</span>
            <span className="chip-status">Syncing</span>
          </div>
          <div className="ingest-file-chip">
            <img src="/icons/link.png" alt="Web" className="chip-icon" />
            <span className="chip-name">Company Docs</span>
            <span className="chip-status">Crawled</span>
          </div>
        </div>

        <div className="ingestion-process-arrow" aria-hidden="true">
          <ArrowRight size={16} />
        </div>

        <div className="ingestion-output-card">
          <div className="output-stage">
            <span className="stage-dot" />
            <span className="stage-label">Extract &amp; OCR</span>
            <span className="stage-check">✓</span>
          </div>
          <div className="output-stage">
            <span className="stage-dot" />
            <span className="stage-label">Recursive Chunking</span>
            <span className="stage-check">✓</span>
          </div>
          <div className="output-stage active">
            <span className="stage-dot pulsing" />
            <span className="stage-label">Dense Embeddings</span>
            <span className="stage-tag">Active</span>
          </div>
        </div>
      </div>

      <div className="ingestion-footer-metrics">
        <span><CheckCircle2 size={11} className="green" /> Zero data loss</span>
        <span>·</span>
        <span>Isolated user scoped vectors</span>
      </div>
    </div>
  )
}

/* Card 2: Indexing Diagram (Exact match with user sketch) */
function IndexingDiagram() {
  return (
    <div className="indexing-canvas-wrap">
      {/* Background grid texture & ambient glow */}
      <div className="diagram-grid-backdrop" aria-hidden="true" />
      <div className="diagram-ambient-glow" aria-hidden="true" />

      {/* SVG Connecting Lines matching the user sketch */}
      <svg className="indexing-svg-layer" viewBox="0 0 500 240" fill="none" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        {/* Top dashed line: top-left (70, 44) -> top-mid (250, 44) */}
        <line x1="110" y1="44" x2="200" y2="44" className="diagram-dashed-line" />
        {/* Top dashed line: top-mid (250, 44) -> top-right (430, 44) */}
        <line x1="300" y1="44" x2="390" y2="44" className="diagram-dashed-line" />

        {/* Left SOLID line: top-left -> bottom-left (solid in sketch) */}
        <line x1="70" y1="68" x2="70" y2="172" className="diagram-solid-line" />

        {/* Right dashed line: top-right -> bottom-right */}
        <line x1="430" y1="68" x2="430" y2="172" className="diagram-dashed-line" />

        {/* Bottom dashed line: bottom-left (70, 196) -> bottom-mid (250, 196) */}
        <line x1="110" y1="196" x2="200" y2="196" className="diagram-dashed-line" />
        {/* Bottom dashed line: bottom-mid (250, 196) -> bottom-right (430, 196) */}
        <line x1="300" y1="196" x2="390" y2="196" className="diagram-dashed-line" />

        {/* Beams connecting each node to the center Indexing hub */}
        <line x1="95" y1="62" x2="190" y2="108" className="diagram-ray-line" />
        <line x1="250" y1="68" x2="250" y2="96" className="diagram-ray-line" />
        <line x1="405" y1="62" x2="310" y2="108" className="diagram-ray-line" />
        <line x1="95" y1="178" x2="190" y2="132" className="diagram-ray-line" />
        <line x1="250" y1="172" x2="250" y2="144" className="diagram-ray-line" />
        <line x1="405" y1="178" x2="310" y2="132" className="diagram-ray-line" />
      </svg>

      {/* Center "Indexing" Hub Node */}
      <div className="diagram-center-hub">
        <div className="center-hub-pulse" />
        <div className="center-hub-badge">
          <div className="center-hub-icon-wrap">
            <Cpu size={14} className="center-hub-icon" />
          </div>
          <div className="center-hub-text-wrap">
            <span className="center-hub-title">Indexing</span>
            <span className="center-hub-sub">Chroma Vector Engine</span>
          </div>
        </div>
      </div>

      {/* 6 Icon Nodes around perimeter */}
      {/* Top row: 3 icons */}
      <div className="diagram-node node-top-left">
        <div className="diagram-node-inner">
          <img src="/icons/pdf.png" alt="PDF" className="diagram-node-icon" />
          <span className="diagram-node-label">PDF</span>
        </div>
      </div>

      <div className="diagram-node node-top-mid">
        <div className="diagram-node-inner">
          <img src="/icons/Gdrive.png" alt="Drive" className="diagram-node-icon" />
          <span className="diagram-node-label">Drive</span>
        </div>
      </div>

      <div className="diagram-node node-top-right">
        <div className="diagram-node-inner">
          <img src="/icons/word.png" alt="DOCX" className="diagram-node-icon" />
          <span className="diagram-node-label">DOCX</span>
        </div>
      </div>

      {/* Bottom row: 3 icons */}
      <div className="diagram-node node-bottom-left">
        <div className="diagram-node-inner">
          <img src="/icons/link.png" alt="Web" className="diagram-node-icon" />
          <span className="diagram-node-label">Web</span>
        </div>
      </div>

      <div className="diagram-node node-bottom-mid">
        <div className="diagram-node-inner">
          <img src="/icons/markdown.png" alt="MD" className="diagram-node-icon" />
          <img src="/icons/txt.png" alt="TXT" className="diagram-node-icon" />
          <span className="diagram-node-label">MD / TXT</span>
        </div>
      </div>

      <div className="diagram-node node-bottom-right">
        <div className="diagram-node-inner">
          <img src="/icons/csv.png" alt="CSV" className="diagram-node-icon" />
          <span className="diagram-node-label">CSV</span>
        </div>
      </div>
    </div>
  )
}

/* Card 3: Hybrid Retrieval & Reranking */
function RetrievalVisual() {
  return (
    <div className="retrieval-canvas-wrap">
      {/* Mock query bar */}
      <div className="retrieval-query-bar">
        <Search size={13} className="query-icon" />
        <span className="query-text">"What checks are required before release?"</span>
        <span className="query-badge">Query (768d)</span>
      </div>

      {/* Dual retrieval streams */}
      <div className="retrieval-dual-stream">
        <div className="retrieval-branch">
          <div className="branch-header">
            <span className="branch-dot dense" />
            <span className="branch-name">Dense Vectors</span>
          </div>
          <span className="branch-detail">Chroma Semantic Search</span>
          <div className="branch-score">Cosine: 0.942</div>
        </div>

        <div className="retrieval-fusion-node">
          <span className="fusion-pill">RRF Fusion</span>
          <span className="rerank-pill">Cross-Encoder</span>
        </div>

        <div className="retrieval-branch">
          <div className="branch-header">
            <span className="branch-dot sparse" />
            <span className="branch-name">Sparse BM25</span>
          </div>
          <span className="branch-detail">Keyword &amp; Exact Tokens</span>
          <div className="branch-score">BM25: 8.84</div>
        </div>
      </div>

      {/* Top ranked results */}
      <div className="retrieval-ranked-list">
        <div className="ranked-item">
          <span className="rank-num">#1</span>
          <span className="rank-title">Engineering_Release_Guide.docx</span>
          <span className="rank-score">99.4% Match</span>
        </div>
        <div className="ranked-item">
          <span className="rank-num">#2</span>
          <span className="rank-title">Production_Runbook.md</span>
          <span className="rank-score">97.8% Match</span>
        </div>
      </div>
    </div>
  )
}

/* Card 4: Grounded Synthesis & Citations */
function SynthesisVisual() {
  return (
    <div className="synthesis-canvas-wrap">
      <div className="synthesis-mock-response">
        <div className="synthesis-header">
          <div className="synthesis-avatar">
            <img src="/butterflylogo.png" alt="Butterfly" />
          </div>
          <span className="synthesis-agent-title">Grounded Answer</span>
          <span className="synthesis-latency">190ms</span>
        </div>

        <p className="synthesis-body-text">
          The release guide requires passing automated tests, a completed peer review, and an approved rollback plan before deployment{' '}
          <span className="synthesis-cite-badge">[1]</span>. Post-rollout requires active telemetry monitoring{' '}
          <span className="synthesis-cite-badge">[2]</span>.
        </p>

        <div className="synthesis-sources-bar">
          <div className="synthesis-source-pill">
            <FileText size={10} />
            <span>[1] Release_Guide.docx</span>
          </div>
          <div className="synthesis-source-pill">
            <FileText size={10} />
            <span>[2] Runbook.md</span>
          </div>
        </div>
      </div>

      <div className="synthesis-trust-footer">
        <span className="trust-item"><ShieldCheck size={12} className="green" /> 100% Grounded</span>
        <span>·</span>
        <span className="trust-item"><CheckCircle2 size={12} className="green" /> Zero Hallucinations</span>
        <span>·</span>
        <span className="trust-item">Auditable Lineage</span>
      </div>
    </div>
  )
}

const services = [
  {
    id: 'ingestion',
    number: '01',
    tag: 'DATA INGESTION',
    title: 'Multi-Source Knowledge Connectors',
    description: 'Ingest unstructured data from PDF, DOCX, TXT, Google Drive, and web pages with automated parsing, OCR, and recursive semantic chunking.',
    component: <IngestionVisual />,
  },
  {
    id: 'indexing',
    number: '02',
    tag: 'VECTOR INDEXING',
    title: 'Hybrid Vector & Lexical Indexing',
    description: 'Vectorize document chunks into high-dimensional embeddings and BM25 sparse indices, synchronized into isolated Chroma collections.',
    component: <IndexingDiagram />,
  },
  {
    id: 'retrieval',
    number: '03',
    tag: 'HYBRID SEARCH',
    title: 'Dual-Stream Search & Cross-Encoder',
    description: 'Simultaneously query dense semantic vectors and lexical keywords with Reciprocal Rank Fusion, followed by deep cross-encoder reranking.',
    component: <RetrievalVisual />,
  },
  {
    id: 'synthesis',
    number: '04',
    tag: 'VERIFIED SYNTHESIS',
    title: 'Grounded Generation & Citations',
    description: 'Stream verified answers anchored strictly to retrieved evidence with verifiable inline citations and zero hallucination guardrails.',
    component: <SynthesisVisual />,
  },
]

export default function ServicesSection() {
  const reduceMotion = useReducedMotion()

  return (
    <section id="services" className="services-section" data-nav-theme="dark" aria-labelledby="services-title">
      <div className="services-container">
        {/* Section Header */}
        <div className="services-header">
          <h2 id="services-title" className="services-title">
            Enterprise-grade RAG.<br />Engineered for precision.
          </h2>
          <p className="services-subtitle">
            Butterfly powers every stage of the intelligence pipeline — from multi-source ingestion and hybrid indexing to verified synthesis with zero hallucinations.
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="services-grid">
          {services.map((item, index) => (
            <motion.article
              key={item.id}
              className="service-card"
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: reduceMotion ? 0 : index * 0.1 }}
            >
              <div className="service-card-header">
                <div className="service-card-meta">
                  <span className="service-number">{item.number}</span>
                  <span className="service-tag">{item.tag}</span>
                </div>
                <h3 className="service-card-title">{item.title}</h3>
                <p className="service-card-desc">{item.description}</p>
              </div>

              <div className="service-canvas-container">
                {item.component}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
