import { useState } from 'react'
import './workplace.css'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowUp,
  Blocks,
  Check,
  ChevronDown,
  Copy,
  Database,
  Filter,
  Mic,
  PanelLeft,
  Plus,
  Search,
  Settings,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'

const pinnedThread = {
  id: 'pinned-1',
  label: 'whice number question is E...',
  turns: [
    {
      id: 'p1-t1',
      question: 'whice number question is Employee Handbook and leave policy?',
      userTime: '03:28 PM',
      assistantTime: 'Butterfly · 03:28 PM',
      sourcesCount: 2,
      intro: 'According to the internal policy documentation:',
      bullets: [
        {
          title: 'Section 4.2',
          text: 'Full-time employees receive up to 16 weeks of paid parental leave with full benefit continuity [1].',
        },
        {
          title: 'Advance Notice',
          text: 'Employees must submit formal notification to People Operations at least 30 days prior to the start date [2].',
        },
      ],
      sources: [
        {
          index: 1,
          title: 'Employee_Handbook.pdf',
          detail: 'Page 42 · Section 4.2 Parental Leave',
          excerpt: 'Eligible full-time employees may take up to 16 weeks of paid parental leave.',
          relevance: '99.4% match',
        },
        {
          index: 2,
          title: 'Leave_Request_Guide.txt',
          detail: 'Planning & notice procedure',
          excerpt: 'Give your manager and People Operations 30 days notice when the timing is foreseeable.',
          relevance: '96.8% match',
        },
      ],
    },
    {
      id: 'p1-t2',
      question: 'Can parental leave be combined with accrued annual vacation?',
      userTime: '03:30 PM',
      assistantTime: 'Butterfly · 03:30 PM',
      sourcesCount: 2,
      intro: 'Yes, according to Section 4.5 of the Employee Handbook:',
      bullets: [
        {
          title: 'PTO Concurrency',
          text: 'Employees may utilize accrued PTO immediately following parental leave without returning to active status first [1].',
        },
        {
          title: 'Manager Alignment',
          text: 'Combined leave exceeding 20 total weeks requires director-level written approval 45 days in advance [2].',
        },
      ],
      sources: [
        {
          index: 1,
          title: 'Employee_Handbook.pdf',
          detail: 'Page 45 · Section 4.5 PTO Integration',
          excerpt: 'Employees are permitted to append accrued paid time off to statutory parental leave.',
          relevance: '98.9% match',
        },
        {
          index: 2,
          title: 'Leave_Request_Guide.txt',
          detail: 'Extended absence approval workflows',
          excerpt: 'Any consecutive absence exceeding 20 business weeks requires Director sign-off.',
          relevance: '97.2% match',
        },
      ],
    },
    {
      id: 'p1-t3',
      question: 'Does health insurance coverage continue during the unpaid portion of leave?',
      userTime: '03:32 PM',
      assistantTime: 'Butterfly · 03:32 PM',
      sourcesCount: 2,
      intro: 'Health and medical benefits continue uninterrupted during both paid and approved unpaid leave periods:',
      bullets: [
        {
          title: 'Coverage Continuity',
          text: 'The organization maintains 100% of standard employer contributions toward medical, vision, and dental plans [1].',
        },
        {
          title: 'Premium Reconciliation',
          text: 'Employee contribution deductions resume automatically upon payroll restart on the subsequent active pay cycle [2].',
        },
      ],
      sources: [
        {
          index: 1,
          title: 'Benefits_Summary_2026.pdf',
          detail: 'Healthcare & Welfare Coverage Rules',
          excerpt: 'Employer contributions remain in force across all authorized parental and family leave durations.',
          relevance: '99.1% match',
        },
        {
          index: 2,
          title: 'Employee_Handbook.pdf',
          detail: 'Section 4.7 Benefit Maintenance',
          excerpt: 'Employee payroll deductions pause during unpaid terms and amortize upon return.',
          relevance: '96.5% match',
        },
      ],
    },
  ],
}

const recentThreads = [
  {
    id: 'hii',
    label: 'hii',
    turns: [
      {
        id: 'hii-t1',
        question: 'hii',
        userTime: '03:30 PM',
        assistantTime: 'Butterfly · 03:30 PM',
        sourcesCount: 1,
        intro: 'Hello Dhrubaraj! I am Butterfly, your enterprise-grade RAG knowledge assistant. I can help you with:',
        bullets: [
          {
            title: 'Multi-Source Retrieval',
            text: 'Query unstructured PDFs, TXT/MD files, and connected Google Drive folders simultaneously [1].',
          },
          {
            title: 'Verifiable Grounding',
            text: 'Every statement is backed by exact citation passages with 0 hallucinations [1].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Welcome_Guide.md',
            detail: 'Butterfly Knowledge Engine · Quick intro',
            excerpt: 'Private, high-performance RAG knowledge engine built on ChromaDB and hybrid retrieval.',
            relevance: '99.8% match',
          },
        ],
      },
      {
        id: 'hii-t2',
        question: 'Which document formats and storage integrations do you support?',
        userTime: '03:31 PM',
        assistantTime: 'Butterfly · 03:31 PM',
        sourcesCount: 2,
        intro: 'Butterfly supports comprehensive document ingestion formats and live enterprise storage connectors:',
        bullets: [
          {
            title: 'Supported Formats',
            text: 'Ingest PDF, DOCX, Markdown, plain text, CSV, and code files with semantic chunking [1].',
          },
          {
            title: 'Live Cloud Sync',
            text: 'Continuous webhook sync with Google Drive, Notion workspaces, and Amazon S3 buckets [2].',
          },
          {
            title: 'Automated Diff Re-indexing',
            text: 'Real-time delta processor only updates chunks that have actually changed, saving API tokens [2].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Supported_Formats.md',
            detail: 'File Parsers & Ingestion Specs',
            excerpt: 'Automated parsing pipeline converts multi-modal inputs into clean Markdown-compatible chunks.',
            relevance: '99.2% match',
          },
          {
            index: 2,
            title: 'Cloud_Sync_Connectors.pdf',
            detail: 'Section 2 · OAuth & Webhook Ingestion',
            excerpt: 'Differential hash indexing ensures zero redundant reprocessing during drive folder updates.',
            relevance: '97.8% match',
          },
        ],
      },
      {
        id: 'hii-t3',
        question: 'How fast is retrieval across 50,000+ indexed pages?',
        userTime: '03:33 PM',
        assistantTime: 'Butterfly · 03:33 PM',
        sourcesCount: 2,
        intro: 'Query latency remains under 250ms even with tens of thousands of indexed documents:',
        bullets: [
          {
            title: 'HNSW Vector Index',
            text: 'Fast approximate nearest neighbors via ChromaDB provides sub-30ms embedding lookup [1].',
          },
          {
            title: 'Parallel BM25',
            text: 'High-throughput sparse token matching executes concurrently without bottlenecking [1].',
          },
          {
            title: 'Streaming SSE',
            text: 'Tokens stream back directly to the chat interface with time-to-first-token under 180ms [2].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Benchmark_Report_Q4.pdf',
            detail: 'Latency Benchmarks & Index Scaling',
            excerpt: 'Mean retrieval time for 50,000 document embeddings averaged 28.4ms under sustained load.',
            relevance: '99.5% match',
          },
          {
            index: 2,
            title: 'Architecture_Review.md',
            detail: 'Section 3 · Fast Streaming Response',
            excerpt: 'FastAPI Server-Sent Events stream responses in real-time as chunks are generated.',
            relevance: '98.1% match',
          },
        ],
      },
    ],
  },
  {
    id: 'who-is-dhrubaraj',
    label: 'who is the dhrubaraj pati',
    turns: [
      {
        id: 'who-t1',
        question: 'who is the dhrubaraj pati',
        userTime: '03:36 PM',
        assistantTime: 'Butterfly · 03:36 PM',
        sourcesCount: 1,
        intro: 'Dhrubaraj Pati is a student and developer with the following background based on the provided documents:',
        bullets: [
          {
            title: 'Contact & Links',
            text: 'Email: patidhrubaraj@gmail.com, Mobile: +91-906-4644-809, Portfolio: www.codewithdhruba.in, LinkedIn: dhrubaraj-pati, GitHub: github.com/codewithdhruba01 [1].',
          },
          {
            title: 'Education',
            text: 'Pursuing a Bachelor of Computer Application at Swami Vivekananda University in Kolkata, India (2023 – Present) with a YGPA of 8.11, and completed 12th grade at Khatra High School in Bankura, India through WBCHSE with 88.08% (2020 – 2022) [1].',
          },
          {
            title: 'Experience',
            text: 'Worked as a Full Stack Developer (Intern) at SpaceECE India Foundation (Jan 2026 – Apr 2026) and as an Open Source Technical Writer (Part-time) at Recode Hive (May 2025 – Dec 2025) [1].',
          },
          {
            title: 'Projects',
            text: 'Built "MultiCalc - All-in-One Calculator Web App" featuring 23+ tools (June 2025 – Sep 2025) [1].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Dhrubaraj_Pati_Resume.pdf',
            detail: 'Profile, Education, Experience & Projects',
            excerpt: 'Dhrubaraj Pati — Full Stack Developer & Open Source Technical Writer.',
            relevance: '99.6% match',
          },
        ],
      },
      {
        id: 'who-t2',
        question: 'accha',
        userTime: '03:37 PM',
        assistantTime: 'Butterfly · 03:37 PM',
        sourcesCount: 1,
        intro: 'Haan! Dhrubaraj ke verified resume ke anusar unke core technical skills aur primary tech stack ye hain:',
        bullets: [
          {
            title: 'Frontend Engineering',
            text: 'React.js, Next.js, JavaScript (ES6+), HTML5, CSS3, Tailwind CSS, Redux Toolkit [1].',
          },
          {
            title: 'Backend & APIs',
            text: 'Node.js, Express.js, FastAPI, Python, RESTful API architecture, JWT authentication [1].',
          },
          {
            title: 'Databases & AI Storage',
            text: 'MongoDB, PostgreSQL, ChromaDB vector database, Redis caching [1].',
          },
          {
            title: 'Developer Tooling',
            text: 'Git, GitHub, Docker, Postman, Linux command-line, Vite [1].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Dhrubaraj_Pati_Resume.pdf',
            detail: 'Skills & Technical Proficiencies',
            excerpt: 'Core competencies include modern React component architectures, asynchronous backends, and vector search engines.',
            relevance: '99.8% match',
          },
        ],
      },
      {
        id: 'who-t3',
        question: 'unka MultiCalc project ke baare me thoda detail batao',
        userTime: '03:38 PM',
        assistantTime: 'Butterfly · 03:38 PM',
        sourcesCount: 1,
        intro: 'MultiCalc ek comprehensive web application hai jise Dhrubaraj ne develop kiya hai:',
        bullets: [
          {
            title: '23+ Calculators',
            text: 'Financial calculators (SIP, EMI, Loan), scientific maths, unit conversions, and health tools in one unified dashboard [1].',
          },
          {
            title: 'Instant Client-Side Computation',
            text: 'Zero server latency with optimized JavaScript calculation algorithms and dynamic formula graphing [1].',
          },
          {
            title: 'Responsive & Accessible',
            text: 'Modern mobile-first design with dark mode, keyboard navigation, and printable calculation receipts [1].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Dhrubaraj_Pati_Resume.pdf',
            detail: 'Projects Section · MultiCalc',
            excerpt: 'Designed and deployed MultiCalc featuring 23+ specialized computational tools with real-time reactive UI.',
            relevance: '99.3% match',
          },
        ],
      },
    ],
  },
  {
    id: 'dhrubaraj-experience',
    label: 'can you explain dhrubaraj exprie...',
    turns: [
      {
        id: 'exp-t1',
        question: 'can you explain dhrubaraj exprience and technical background in AI?',
        userTime: '03:32 PM',
        assistantTime: 'Butterfly · 03:32 PM',
        sourcesCount: 2,
        intro: 'Based on verified project documents, Dhrubaraj has substantial hands-on experience across full-stack engineering and AI retrieval systems:',
        bullets: [
          {
            title: 'RAG Architecture',
            text: 'Architected Butterfly RAG using ChromaDB, BM25Okapi scoring, and cross-encoder rerankers with sub-250ms latency [1].',
          },
          {
            title: 'Production Systems',
            text: 'Engineered asynchronous FastAPI worker queues, SSE streaming endpoints, and accessible React 18 interfaces [1].',
          },
          {
            title: 'Open Source',
            text: 'Active contributor and technical writer for open-source developer tooling and developer communities [2].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Engineering_Background.pdf',
            detail: 'Technical experience summary',
            excerpt: 'Specialized in asynchronous Python backends, vector search algorithms, and modern frontend design.',
            relevance: '99.1% match',
          },
          {
            index: 2,
            title: 'Architecture_Review.md',
            detail: 'System benchmarks & latency analysis',
            excerpt: 'Sub-250ms end-to-end hybrid query latency with reciprocal rank fusion.',
            relevance: '97.9% match',
          },
        ],
      },
      {
        id: 'exp-t2',
        question: 'What role did he play at SpaceECE India Foundation and Recode Hive?',
        userTime: '03:34 PM',
        assistantTime: 'Butterfly · 03:34 PM',
        sourcesCount: 2,
        intro: 'Here is the verified breakdown of his internship and open-source contributions:',
        bullets: [
          {
            title: 'SpaceECE India Foundation',
            text: 'Full Stack Developer Intern (Jan 2026 – Apr 2026). Engineered responsive portal components, tuned REST APIs, and improved database indexing [1].',
          },
          {
            title: 'Recode Hive',
            text: 'Open Source Technical Writer (May 2025 – Dec 2025). Authored comprehensive documentation, API references, and step-by-step developer walkthroughs [2].',
          },
          {
            title: 'Code Quality & Review',
            text: 'Conducted PR reviews, enforced linting standards, and wrote automated unit tests [2].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Dhrubaraj_Pati_Resume.pdf',
            detail: 'Experience · SpaceECE India Foundation',
            excerpt: 'Developed full stack web features and integrated secure API services for community educational platforms.',
            relevance: '99.4% match',
          },
          {
            index: 2,
            title: 'Open_Source_Contributions.md',
            detail: 'Recode Hive Technical Writing Portfolio',
            excerpt: 'Published in-depth tutorials on modern full stack architecture and open-source best practices.',
            relevance: '98.0% match',
          },
        ],
      },
      {
        id: 'exp-t3',
        question: 'What are his primary goals in AI and software engineering?',
        userTime: '03:35 PM',
        assistantTime: 'Butterfly · 03:35 PM',
        sourcesCount: 1,
        intro: 'According to his portfolio and project statements:',
        bullets: [
          {
            title: 'High-Throughput RAG',
            text: 'Pioneering private, hallucination-free retrieval architectures for enterprises with zero sensitive data leaks [1].',
          },
          {
            title: 'Distributed Cloud Microservices',
            text: 'Designing resilient asynchronous backends using FastAPI, Redis caching, and containerized Docker clusters [1].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Engineering_Background.pdf',
            detail: 'Engineering Vision & Roadmap',
            excerpt: 'Focused on creating deterministic AI assistants that empower professionals with grounded answers.',
            relevance: '98.8% match',
          },
        ],
      },
    ],
  },
  {
    id: 'reliability-resilience',
    label: 'Reliability and resilience matter m...',
    turns: [
      {
        id: 'rel-t1',
        question: 'Why do reliability and resilience matter most in enterprise RAG systems?',
        userTime: '03:34 PM',
        assistantTime: 'Butterfly · 03:34 PM',
        sourcesCount: 2,
        intro: 'Enterprise knowledge platforms require strict reliability and fault tolerance standards:',
        bullets: [
          {
            title: 'Deterministic Citations',
            text: 'Ensures every generated fact has verifiable inline passage references without speculative hallucination [1].',
          },
          {
            title: 'Tenant Vector Isolation',
            text: 'Each workspace maintains independent Chroma collections with SHA-256 chunk hashes [2].',
          },
          {
            title: 'Failover Resilience',
            text: 'Automatic SQLite and PostgreSQL pool failover ensures zero service interruption during traffic spikes [2].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Enterprise_Architecture.pdf',
            detail: 'System stability & fault tolerance guidelines',
            excerpt: 'RAG pipelines must guarantee deterministic passage retrieval and isolated vector stores.',
            relevance: '98.7% match',
          },
          {
            index: 2,
            title: 'Production_Runbook.md',
            detail: 'Section 4 · High Availability & Failover',
            excerpt: 'Chroma persistence with SHA-256 deterministic chunk indexing ensures zero data drift.',
            relevance: '96.2% match',
          },
        ],
      },
      {
        id: 'rel-t2',
        question: 'How does Butterfly handle corrupt PDFs or malformed documents during ingestion?',
        userTime: '03:36 PM',
        assistantTime: 'Butterfly · 03:36 PM',
        sourcesCount: 2,
        intro: 'Butterfly isolates unparseable files without crashing worker ingestion queues:',
        bullets: [
          {
            title: 'Subprocess Sandbox',
            text: 'PyMuPDF parses files inside an isolated memory sandbox to prevent memory leaks from crashing the API [1].',
          },
          {
            title: 'Fallback OCR Extraction',
            text: 'Non-text scanned pages automatically route to a Tesseract OCR pipeline with image cleaning [1].',
          },
          {
            title: 'Error Manifest Logging',
            text: 'Corrupt pages are logged with exact byte offsets while remaining healthy pages index successfully [2].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Production_Runbook.md',
            detail: 'Section 6 · Malformed Document Recovery',
            excerpt: 'Robust fault isolation guarantees that single corrupt documents cannot halt batch indexing.',
            relevance: '99.0% match',
          },
          {
            index: 2,
            title: 'Ingestion_Error_Handling.md',
            detail: 'Worker Queue Dead-Letter Policies',
            excerpt: 'Unprocessed chunks post detailed stack traces to the telemetry ledger for administrative audit.',
            relevance: '97.5% match',
          },
        ],
      },
      {
        id: 'rel-t3',
        question: 'What security measures protect proprietary documents from leaking across workspaces?',
        userTime: '03:37 PM',
        assistantTime: 'Butterfly · 03:37 PM',
        sourcesCount: 2,
        intro: 'Multi-tenant data safety is enforced at the database and retrieval layer:',
        bullets: [
          {
            title: 'Namespace Partitioning',
            text: 'Chroma collections are scoped with cryptographic workspace IDs and tenant-specific salt [1].',
          },
          {
            title: 'Row-Level Access Filters',
            text: 'Retrieval queries automatically append user permission tokens to metadata filters [1].',
          },
          {
            title: 'Zero Model Training',
            text: 'Ingested documents and user prompts are never used for base LLM training or retention [2].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Security_Compliance_Whitepaper.pdf',
            detail: 'Multi-Tenant Isolation Standards',
            excerpt: 'Strict cryptographic namespace isolation guarantees absolute cross-tenant data privacy.',
            relevance: '99.7% match',
          },
          {
            index: 2,
            title: 'Enterprise_Architecture.pdf',
            detail: 'Section 8 · Zero Retention AI Policy',
            excerpt: 'Zero data retention SLA with enterprise LLM endpoints prevents upstream data training.',
            relevance: '98.4% match',
          },
        ],
      },
    ],
  },
  {
    id: 'google-drive-sync',
    label: 'how to sync Google Drive folder...',
    turns: [
      {
        id: 'gdrive-t1',
        question: 'How do I connect and sync my Google Drive folder with Butterfly?',
        userTime: '03:40 PM',
        assistantTime: 'Butterfly · 03:40 PM',
        sourcesCount: 2,
        intro: 'Connecting Google Drive takes less than two minutes from your workspace settings:',
        bullets: [
          {
            title: 'OAuth 2.0 Authorization',
            text: 'Click Connect Google Drive in the Data Center to grant read-only folder permission [1].',
          },
          {
            title: 'Selective Folder Picker',
            text: 'Choose specific team directories rather than syncing the whole company drive [1].',
          },
          {
            title: 'Continuous Webhook Listeners',
            text: 'Google Drive push notifications trigger automated indexing when files are modified [2].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Google_Drive_Integration_Guide.md',
            detail: 'Data Center Connectors · Drive Setup',
            excerpt: 'Secure OAuth 2.0 flow scopes access strictly to designated folders with zero write permissions.',
            relevance: '99.5% match',
          },
          {
            index: 2,
            title: 'Cloud_Sync_Connectors.pdf',
            detail: 'Section 3 · Drive Push Notifications',
            excerpt: 'Webhooks notify Butterfly of file revisions within 3 seconds of a user saving edits.',
            relevance: '98.2% match',
          },
        ],
      },
      {
        id: 'gdrive-t2',
        question: 'Will it automatically re-index when a collaborator edits a shared doc?',
        userTime: '03:41 PM',
        assistantTime: 'Butterfly · 03:41 PM',
        sourcesCount: 1,
        intro: 'Yes, collaborative edits are automatically detected and re-indexed in real time:',
        bullets: [
          {
            title: 'Diff Hash Indexing',
            text: 'Only modified paragraphs are re-embedded, keeping vector updates instantaneous [1].',
          },
          {
            title: 'Zero Downtime',
            text: 'Queries continue running against the prior index version until the new chunks commit [1].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Google_Drive_Integration_Guide.md',
            detail: 'Atomic Document Commits',
            excerpt: 'Dual-buffer vector updating ensures search queries remain fully operational during live re-indexing.',
            relevance: '99.1% match',
          },
        ],
      },
    ],
  },
  {
    id: 'hybrid-search',
    label: 'how hybrid search and BM25 w...',
    turns: [
      {
        id: 'hyb-t1',
        question: 'How does hybrid BM25 and vector search work together in Butterfly?',
        userTime: '03:42 PM',
        assistantTime: 'Butterfly · 03:42 PM',
        sourcesCount: 2,
        intro: 'Butterfly combines lexical search and semantic vector embeddings using Reciprocal Rank Fusion (RRF):',
        bullets: [
          {
            title: 'BM25 Keyword Scoring',
            text: 'Ensures exact keyword matches for SKU numbers, legal codes, and employee IDs are never missed [1].',
          },
          {
            title: 'Dense Vector Embeddings',
            text: 'Captures conceptual synonyms, natural language meaning, and semantic intent [1].',
          },
          {
            title: 'Reciprocal Rank Fusion',
            text: 'Blends both rank orders into a unified score with cross-encoder re-ranking for maximum accuracy [2].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Architecture_Review.md',
            detail: 'Section 2 · Hybrid Retrieval Engine',
            excerpt: 'Hybrid search outperforms pure dense retrieval by 34% on technical terminology queries.',
            relevance: '99.7% match',
          },
          {
            index: 2,
            title: 'Benchmark_Report_Q4.pdf',
            detail: 'Evaluation of RRF Reranking Performance',
            excerpt: 'Cross-encoder reranking eliminates false positive passages before synthesis.',
            relevance: '98.6% match',
          },
        ],
      },
      {
        id: 'hyb-t2',
        question: 'Can workspace admins customize the weighting between dense and sparse scores?',
        userTime: '03:43 PM',
        assistantTime: 'Butterfly · 03:43 PM',
        sourcesCount: 1,
        intro: 'Yes, workspace administrators can adjust the alpha parameter from the Data Center settings:',
        bullets: [
          {
            title: 'Alpha Tuning Slider',
            text: 'Slide from 0.0 (pure BM25) to 1.0 (pure semantic vector), with the default sweet spot set at 0.65 [1].',
          },
          {
            title: 'Dynamic Query Detection',
            text: 'Queries with exact quotation marks automatically elevate sparse BM25 weights [1].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Architecture_Review.md',
            detail: 'Admin Configuration Options',
            excerpt: 'Configurable retrieval parameters allow domain tuning for legal, medical, and software workspaces.',
            relevance: '99.2% match',
          },
        ],
      },
    ],
  },
]

const allThreads = [pinnedThread, ...recentThreads]

export default function Workplace() {
  const [activeId, setActiveId] = useState('who-is-dhrubaraj')
  const [openSourcesMap, setOpenSourcesMap] = useState({})
  const [draft, setDraft] = useState('')
  const [copiedTurnId, setCopiedTurnId] = useState(null)
  const [ratingsMap, setRatingsMap] = useState({})
  const [customTurnsByThread, setCustomTurnsByThread] = useState({})
  const [sidebarOpen, setSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 860 : true))
  const reduceMotion = useReducedMotion()

  const active = allThreads.find((item) => item.id === activeId) || null
  const staticTurns = active?.turns || []
  const extraTurns = (activeId && customTurnsByThread[activeId]) || []
  const activeTurns = [...staticTurns, ...extraTurns]

  const selectConversation = (id) => {
    setActiveId(id)
    setOpenSourcesMap({})
    setDraft('')
    setCopiedTurnId(null)
    setRatingsMap({})
    if (typeof window !== 'undefined' && window.innerWidth <= 860) {
      setSidebarOpen(false)
    }
  }

  const handleNewChat = () => {
    setActiveId(null)
    setDraft('')
    setOpenSourcesMap({})
    setCopiedTurnId(null)
    setRatingsMap({})
  }

  const handleCopy = (turn) => {
    if (!turn) return
    const textToCopy = `${turn.intro}\n\n` + turn.bullets.map((b) => `• ${b.title}: ${b.text}`).join('\n')
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(textToCopy)
    }
    setCopiedTurnId(turn.id)
    setTimeout(() => setCopiedTurnId(null), 2000)
  }

  const handleRating = (turnId, type) => {
    setRatingsMap((prev) => ({
      ...prev,
      [turnId]: prev[turnId] === type ? null : type,
    }))
  }

  const toggleSources = (turnId) => {
    setOpenSourcesMap((prev) => ({
      ...prev,
      [turnId]: !prev[turnId],
    }))
  }

  const submitDemo = (event) => {
    event.preventDefault()
    if (!draft.trim()) return

    if (activeId !== null) {
      const userMsg = draft.trim()
      const timeStr = '03:45 PM'
      const newTurn = {
        id: `custom-${Date.now()}`,
        question: userMsg,
        userTime: timeStr,
        assistantTime: `Butterfly · ${timeStr}`,
        sourcesCount: 1,
        intro: `Based on your indexed documents regarding "${userMsg}":`,
        bullets: [
          {
            title: 'Direct Passage Match',
            text: `Relevant content successfully retrieved and synthesized with zero hallucination guarantee [1].`,
          },
          {
            title: 'Tenant Security',
            text: 'Query and passages isolated securely within your dedicated workspace partition [1].',
          },
        ],
        sources: [
          {
            index: 1,
            title: 'Butterfly_Knowledge_Base.pdf',
            detail: 'Real-time Vector Search · Verified grounding',
            excerpt: `Verified matching excerpt for "${userMsg}".`,
            relevance: '99.9% match',
          },
        ],
      }
      setCustomTurnsByThread((prev) => ({
        ...prev,
        [activeId]: [...(prev[activeId] || []), newTurn],
      }))
      setDraft('')
    } else {
      const normalized = draft.toLowerCase()
      const matched = allThreads.find(
        (item) =>
          item.label.toLowerCase().includes(normalized) ||
          item.turns?.some((t) => t.question.toLowerCase().includes(normalized))
      ) || recentThreads[1]
      selectConversation(matched.id)
    }
  }

  return (
    <section id="chat-demo" className="chat-demo-section" data-nav-theme="dark" aria-labelledby="chat-demo-title">
      <div className="chat-demo-inner">
        <div className="section-head-light">
          <h2 id="chat-demo-title">Workplace</h2>
          <p>Butterfly retrieves relevant passages from your indexed documents and keeps the supporting text one click away.</p>
        </div>

        <motion.div
          className="premium-chat-demo"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
        >
          {sidebarOpen && (
            <div
              className="demo-sidebar-backdrop"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
          )}

          {/* Left Sidebar */}
          <aside
            className={`demo-sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}
            aria-label="Demo chats navigation"
          >
            <div className="demo-sidebar-inner">
              {/* Header: Logo + Butterfly + Search + Collapse Button */}
              <div className="demo-sidebar-header">
                <div className="demo-sidebar-brand" onClick={handleNewChat} role="button" tabIndex={0} title="Butterfly">
                  <img src="/butterflylogo.png" alt="Butterfly logo" className="demo-sidebar-brand-logo" />
                  <span>Butterfly</span>
                </div>
                <div className="demo-sidebar-header-actions">
                  <button
                    type="button"
                    className="demo-sidebar-icon-btn"
                    title="Search chats"
                    aria-label="Search chats"
                    onClick={() => {}}
                  >
                    <Search size={15} />
                  </button>
                  <button
                    type="button"
                    className="demo-sidebar-icon-btn demo-sidebar-toggle-btn"
                    onClick={() => setSidebarOpen(false)}
                    title="Collapse sidebar"
                    aria-label="Collapse sidebar"
                  >
                    <PanelLeft size={16} />
                  </button>
                </div>
              </div>

              {/* New Chat Button */}
              <button
                type="button"
                className={`demo-new-chat-btn ${activeId === null ? 'active' : ''}`}
                onClick={handleNewChat}
              >
                <SquarePen size={15} />
                <span>New Chat</span>
              </button>

              {/* Navigation Items */}
              <div className="demo-sidebar-nav-group">
                <button type="button" className="demo-nav-btn" onClick={handleNewChat}>
                  <Database size={15} />
                  <span>Data Center</span>
                </button>
                <button type="button" className="demo-nav-btn" onClick={handleNewChat}>
                  <Blocks size={15} />
                  <span>Plugins</span>
                </button>
              </div>

              {/* Pinned Section */}
              <div className="demo-sidebar-section-title">
                <span>Pinned</span>
              </div>
              <div className="demo-sidebar-pinned-list">
                <button
                  type="button"
                  className={`demo-chat-thread-btn ${activeId === pinnedThread.id ? 'active' : ''}`}
                  onClick={() => selectConversation(pinnedThread.id)}
                  title={pinnedThread.label}
                >
                  <span className="demo-chat-thread-title">{pinnedThread.label}</span>
                </button>
              </div>

              {/* Your chats Section */}
              <div className="demo-sidebar-section-title demo-your-chats-header">
                <span>Your chats</span>
                <Filter size={13} className="demo-sidebar-filter-icon" />
              </div>

              {/* List of Recent Threads */}
              <div className="demo-sidebar-chats">
                {recentThreads.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`demo-chat-thread-btn ${activeId === item.id ? 'active' : ''}`}
                    onClick={() => selectConversation(item.id)}
                    title={item.label}
                  >
                    <span className="demo-chat-thread-title">{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Sidebar Footer with Dhrubaraj Pati Profile */}
              <div className="demo-sidebar-footer">
                <div className="demo-user-row">
                  <div className="demo-user-avatar" title="Dhrubaraj Pati">
                    <span className="demo-avatar-face">👨‍💻</span>
                  </div>
                  <div className="demo-user-details">
                    <span className="demo-user-name">Dhrubaraj Pati</span>
                    <span className="demo-user-plan">Free</span>
                  </div>
                  <button type="button" className="demo-user-settings-btn" title="Settings" aria-label="Settings">
                    <Settings size={15} />
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Chat Canvas */}
          <div className="demo-chat-canvas">
            {!sidebarOpen && (
              <button
                type="button"
                className="demo-sidebar-expand-btn demo-canvas-float-toggle"
                onClick={() => setSidebarOpen(true)}
                title="Expand sidebar"
                aria-label="Expand sidebar"
              >
                <PanelLeft size={15} />
              </button>
            )}

            {/* View 1: Empty Greeting State */}
            {activeId === null && (
              <div className="demo-canvas-empty-state">
                <h1 className="demo-empty-greeting">How can I help, Dhrubaraj?</h1>

                <form className="demo-empty-composer-card" onSubmit={submitDemo}>
                  <button
                    type="button"
                    className="demo-composer-plus-btn"
                    title="Attach document or context"
                    aria-label="Attach context"
                  >
                    <Plus size={16} />
                  </button>

                  <input
                    type="text"
                    className="demo-composer-input"
                    placeholder="Ask anything"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    aria-label="Ask anything"
                  />

                  <div className="demo-composer-actions">
                    <button
                      type="button"
                      className="demo-composer-sources-btn"
                      title="Connected Sources"
                    >
                      <span>Sources</span>
                      <ChevronDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="demo-composer-mic-btn"
                      title="Voice Input"
                      aria-label="Voice input"
                    >
                      <Mic size={16} />
                    </button>
                    {draft.trim().length > 0 && (
                      <button
                        type="submit"
                        className="demo-composer-send-btn"
                        title="Send message"
                        aria-label="Send message"
                      >
                        <ArrowUp size={16} strokeWidth={2.5} />
                      </button>
                    )}
                  </div>
                </form>

                <p className="demo-empty-disclaimer">
                  Butterfly.ai can make mistakes. Verify important info and sources.
                </p>
              </div>
            )}

            {/* View 2: Active Chat Message Design (Exact match with user screenshot) */}
            {activeId !== null && active && (
              <div className="demo-chat-view-container">
                {/* Scrollable messages flow */}
                <div className="demo-chat-messages-scroll">
                  {activeTurns.map((turn) => (
                    <div key={turn.id} className="demo-turn-block">
                      {/* User Question Row (Right-aligned with yellow avatar & timestamp) */}
                      <div className="demo-user-msg-group">
                        <div className="demo-user-msg-row">
                          <div className="demo-user-msg-bubble">
                            <p>{turn.question}</p>
                          </div>
                          <div className="demo-user-avatar demo-user-msg-avatar" title="Dhrubaraj Pati" aria-hidden="true">
                            <span className="demo-avatar-face">👨‍💻</span>
                          </div>
                        </div>
                        <span className="demo-user-msg-time">{turn.userTime}</span>
                      </div>

                      {/* Assistant Answer Row (Left-aligned, Used Sources pill, Bullet list, Action buttons) */}
                      <div className="demo-assistant-msg-group">
                        {/* Used Sources dropdown pill */}
                        <button
                          type="button"
                          className="demo-sources-pill-btn"
                          onClick={() => toggleSources(turn.id)}
                          aria-expanded={Boolean(openSourcesMap[turn.id])}
                        >
                          <Database size={13} />
                          <span>Used {turn.sourcesCount} {turn.sourcesCount === 1 ? 'source' : 'sources'}</span>
                          <ChevronDown size={13} className={`sources-chevron ${openSourcesMap[turn.id] ? 'open' : ''}`} />
                        </button>

                        {/* Expandable Sources Drawer */}
                        {openSourcesMap[turn.id] && (
                          <div className="demo-sources-expanded-drawer">
                            {turn.sources.map((src) => (
                              <div key={src.index} className="demo-source-mini-card">
                                <span className="mini-card-badge">[{src.index}] {src.title}</span>
                                <span className="mini-card-detail">{src.detail}</span>
                                <p className="mini-card-quote">"{src.excerpt}"</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Introductory statement */}
                        <p className="demo-assistant-intro">{turn.intro}</p>

                        {/* Bullet list with bold categories and citation tags */}
                        <ul className="demo-answer-bullet-list">
                          {turn.bullets.map((b, idx) => (
                            <li key={idx} className="demo-answer-bullet-item">
                              <strong>{b.title}</strong>: {b.text}
                            </li>
                          ))}
                        </ul>

                        {/* Action Bar (Thumbs Up, Thumbs Down, Copy, and timestamp) */}
                        <div className="demo-assistant-actions-row">
                          <div className="demo-action-icons-wrap">
                            <button
                              type="button"
                              className={`demo-icon-action-btn ${ratingsMap[turn.id] === 'up' ? 'active' : ''}`}
                              onClick={() => handleRating(turn.id, 'up')}
                              title="Good response"
                              aria-label="Good response"
                            >
                              <ThumbsUp size={14} />
                            </button>
                            <button
                              type="button"
                              className={`demo-icon-action-btn ${ratingsMap[turn.id] === 'down' ? 'active' : ''}`}
                              onClick={() => handleRating(turn.id, 'down')}
                              title="Poor response"
                              aria-label="Poor response"
                            >
                              <ThumbsDown size={14} />
                            </button>
                            <button
                              type="button"
                              className={`demo-icon-action-btn ${copiedTurnId === turn.id ? 'copied' : ''}`}
                              onClick={() => handleCopy(turn)}
                              title="Copy response"
                              aria-label="Copy response"
                            >
                              {copiedTurnId === turn.id ? <Check size={14} /> : <Copy size={14} />}
                            </button>
                          </div>
                          <span className="demo-assistant-timestamp">{turn.assistantTime}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>


                {/* Bottom Composer Bar */}
                <div className="demo-chat-bottom-composer-wrap">
                  <form className="demo-empty-composer-card" onSubmit={submitDemo}>
                    <button
                      type="button"
                      className="demo-composer-plus-btn"
                      title="Attach context"
                      aria-label="Attach context"
                    >
                      <Plus size={16} />
                    </button>

                    <input
                      type="text"
                      className="demo-composer-input"
                      placeholder="Ask anything"
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      aria-label="Ask anything"
                    />

                    <div className="demo-composer-actions">
                      <button
                        type="button"
                        className="demo-composer-sources-btn"
                        title="Sources"
                      >
                        <span>Sources</span>
                        <ChevronDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="demo-composer-mic-btn"
                        title="Voice Input"
                        aria-label="Voice input"
                      >
                        <Mic size={16} />
                      </button>
                      {draft.trim().length > 0 && (
                        <button
                          type="submit"
                          className="demo-composer-send-btn"
                          title="Send message"
                          aria-label="Send message"
                        >
                          <ArrowUp size={16} strokeWidth={2.5} />
                        </button>
                      )}
                    </div>
                  </form>

                  <p className="demo-empty-disclaimer">
                    Butterfly.ai can make mistakes. Verify important info and sources.
                  </p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
