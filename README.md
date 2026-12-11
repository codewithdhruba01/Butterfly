# Butterfly.ai

**Your Knowledge. Your AI. Your Answers.**
An intelligent AI workspace that transforms your documents, websites, and connected knowledge sources into meaningful conversations with traceable, source-backed answers.

![Butterfly.ai Homepage & Workspace Preview](frontend/public/assets/home.png)

## 1. Introduction

**Butterfly** is an open-source, production-oriented AI knowledge workspace built around Retrieval-Augmented Generation (RAG).

Its primary objective is to reduce AI hallucinations by grounding generated responses in information retrieved from user-provided knowledge sources.

Instead of relying entirely on an LLM's pretrained knowledge, Butterfly retrieves relevant information from uploaded documents, public web pages, and connected Google Drive files before generating an answer.

Every response can include source citations, allowing users to verify where the information originated.

### The Problem

Traditional AI assistants can generate convincing answers that are incomplete, inaccurate, or unsupported by available evidence.

This becomes particularly problematic when working with:

- Large collections of documents.
- Academic notes and research papers.
- Technical documentation.
- Internal organizational knowledge.
- Frequently updated information.
- Private knowledge bases.

### The Solution

Butterfly introduces a retrieval-first workflow that connects user knowledge with AI generation.

Users can upload documents, connect Google Drive, index web pages, and ask questions in natural language.

The system retrieves relevant content, ranks the evidence, and generates a contextual response with citations.

### Project Objectives

- Minimize unsupported AI-generated answers.
- Provide a unified workspace for multiple knowledge sources.
- Improve retrieval accuracy through hybrid search.
- Deliver contextual answers with verifiable citations.
- Maintain isolated and private user workspaces.
- Support reliable AI generation through model-provider fallback.
- Make document-based AI accessible through a clean interface.

---

## 2. Key Features

![Butterfly.ai Key Features & RAG Pipeline](frontend/public/assets/feature.png)

### Knowledge Management

- **Multi-source ingestion:** Import PDF, DOCX, TXT, images (PNG, JPG, JPEG, WEBP), public URLs, and Google Drive documents.
- **Multimodal Gemini Vision OCR:** Extract verbatim printed/handwritten text, Markdown tables, and diagram/flowchart descriptions from uploaded images using `gemini-3.5-flash-lite` and `gemini-3.8-flash`.
- **Scanned PDF Fallback:** Automatically detects scanned or low-text PDF pages (< 30 characters), renders them via PyMuPDF (`fitz`), and triggers Gemini Vision OCR.
- **Document extraction:** Extract readable content from supported document formats.
- **Recursive chunking:** Split large documents into smaller, overlapping text segments.
- **Persistent indexing:** Store document embeddings for future retrieval.
- **Source management:** View indexed sources and remove documents from the knowledge base.

### Intelligent Retrieval

- **Dense vector search:** Retrieve information based on semantic similarity.
- **BM25 keyword search:** Identify exact terms, technical keywords, and identifiers.
- **Reciprocal Rank Fusion:** Combine results from different retrieval strategies.
- **Neural reranking:** Improve relevance using a Cross-Encoder model.
- **Live Web Search:** Real-time internet search toggle powered by DuckDuckGo and Tavily, fetching fresh external evidence without mandatory API keys.
- **Hybrid RAG Grounding:** Dynamically blends private indexed documents with live web search results for up-to-date, zero-hallucination answers.
- **Context expansion:** Retrieve relevant parent context when needed.
- **Inline citations:** Connect generated answers with their supporting sources (documents, Drive files, and live web URLs).

### AI Conversation

- **Streaming responses:** Receive generated answers progressively using Server-Sent Events.
- **Strict factual mode:** Prioritize information explicitly supported by retrieved context.
- **Synthesis mode:** Generate summaries, flashcards, interview questions, and other structured outputs using document context.
- **Model fallback:** Switch between supported AI models when a provider encounters availability or rate-limit issues.
- **Persistent history:** Save conversations and retrieve previous messages.
- **Multi-threading:** Organize conversations into separate threads.

### Privacy and Security

- User authentication and session management.
- User-scoped document retrieval.
- Isolated conversation histories.
- Protected Google OAuth credentials.
- CSRF validation for protected mutation routes.
- Private workspace architecture.

### Developer Experience

- FastAPI backend.
- React-based frontend.
- Interactive API documentation.
- Built-in documentation hub.
- Docker-based deployment support.
- RAG evaluation using RAGAS.
- Local development with SQLite.

---

## 3. System Architecture

Butterfly follows a modular architecture that separates the frontend, API, document-processing pipeline, retrieval engine, AI generation layer, and persistence systems.

### Architecture Components

| Component                | Responsibility                                                |
| ------------------------ | ------------------------------------------------------------- |
| React Frontend           | User interface, conversations, settings, and documentation    |
| FastAPI Backend          | REST APIs, authentication, ingestion, and query orchestration |
| Ingestion Engine         | Document extraction, normalization, and chunking              |
| Embedding Engine         | Convert text into dense vector representations                |
| ChromaDB                 | Persistent vector storage                                     |
| BM25                     | Keyword-based retrieval                                       |
| RRF                      | Combine multiple retrieval result lists                       |
| Cross-Encoder            | Rerank retrieved passages                                     |
| LLM Provider             | Generate contextual answers                                   |
| PostgreSQL / SQLite      | Store accounts, conversations, and source metadata            |
| Google Drive Integration | Access and synchronize selected cloud documents               |

---

## 4. How Butterfly Works

Butterfly processes knowledge through four major stages.

### Stage 1 — Knowledge Ingestion

Users provide knowledge through supported sources:

- PDF documents (digital & scanned).
- Word documents (`.docx`).
- Plain text (`.txt`).
- Images (`.png`, `.jpg`, `.jpeg`, `.webp`).
- Public website URLs.
- Selected Google Drive files & images.

The ingestion engine extracts text and structure using appropriate parsers.

**Processing technologies:**

- PyMuPDF (`fitz`) for PDF text extraction and raster rendering for OCR fallback.
- Google Gemini Vision (`gemini-3.5-flash-lite` / `gemini-3.8-flash`) for multimodal image & scanned document OCR.
- docx2txt for Word documents.
- BeautifulSoup4 for HTML content extraction.
- DuckDuckGo & Tavily engines for on-demand live web search.

### Stage 2 — Text Processing and Indexing

Extracted content is divided into smaller text segments using recursive chunking.

The documented configuration uses:

| Parameter            |      Value |
| -------------------- | ---------: |
| Chunk size           | 500 tokens |
| Chunk overlap        |  50 tokens |
| Embedding dimensions |        384 |

Each chunk is processed by the embedding model to generate a dense vector representation.

Butterfly maintains two retrieval representations:

1. **Dense indexing:** Semantic embeddings stored in ChromaDB.
2. **Sparse indexing:** Keyword information indexed using BM25.

User-specific metadata is associated with indexed content to maintain workspace isolation.

### Stage 3 — Hybrid Retrieval and Reranking

When a user submits a question, Butterfly searches the indexed knowledge base using two retrieval strategies.

**A. Dense Semantic Search**

Uses `sentence-transformers/all-MiniLM-L6-v2` to identify semantically relevant content.

It can retrieve information even when the question uses different wording from the original document.

**B. BM25 Keyword Search**

Uses lexical matching to identify exact keywords, technical terms, IDs, and proper nouns.

**C. Reciprocal Rank Fusion (RRF)**

Combines the ranked results from both retrieval methods.

The fusion formula is:

\[
RRF(d)=\sum\_{r \in R}\frac{1}{k+rank_r(d)}
\]

Where:

- `d` represents a retrieved document.
- `R` represents the retrieval result lists.
- `rank` represents the position of a document.
- `k` is the RRF constant, configured as 60.

**D. Cross-Encoder Reranking**

The retrieved candidates are passed through a Cross-Encoder model:

`cross-encoder/ms-marco-MiniLM-L-6-v2`

The model evaluates query-passage relevance and helps prioritize the most useful evidence.

### Stage 4 — Contextual Generation and Streaming

The highest-ranked evidence is assembled into the generation context.

The generation layer applies the selected response mode and supported model-provider configuration.

The response is then streamed to the frontend using Server-Sent Events (SSE).

Users can progressively see the answer instead of waiting for the entire response to finish.

```mermaid
flowchart TD
    A["User Documents / URLs / Drive"] --> B["Content Extraction"]
    B --> C["Recursive Chunking"]
    C --> D["Embedding Generation"]
    C --> E["BM25 Indexing"]

    D --> F[("ChromaDB")]
    F --> G["Dense Search"]
    E --> H["Keyword Search"]

    Q["User Question"] --> G
    Q --> H

    G --> I["Reciprocal Rank Fusion"]
    H --> I

    I --> J["Cross-Encoder Reranking"]
    J --> K["Context Assembly"]
    K --> L["LLM Generation"]
    L --> M["Citation Generation"]
    M --> N["SSE Token Streaming"]
    N --> O["React Chat Interface"]
```

---

## 5. Core Functional Modules

Butterfly uses a modular codebase to separate ingestion, retrieval, storage, authentication, and generation responsibilities.

| Module                | Responsibilities                                                                   |
| --------------------- | ---------------------------------------------------------------------------------- |
| `src/ingest.py`       | Extract PDF, DOCX, text, and images; Gemini Vision OCR and recursive chunking       |
| `src/web_search.py`   | Real-time live web search using DuckDuckGo HTML parser, ddgs, and Tavily fallback  |
| `src/chroma_store.py` | Manage persistent ChromaDB collections and user-scoped vector storage              |
| `src/embedding.py`    | Generate dense embeddings using Sentence Transformers                              |
| `src/search.py`       | Hybrid retrieval, BM25, RRF, reranking, live web synthesis, and inline citations   |
| `src/drive_loader.py` | Google OAuth integration, Drive file & image retrieval, and token refresh          |
| `src/database.py`     | SQLAlchemy ORM, SQLite/PostgreSQL connectivity, and database initialization        |
| `backend/main.py`     | FastAPI application, authentication, REST APIs, background jobs, and SSE streaming |
| `frontend/`           | React interface, chat experience, documentation, and application navigation        |

---

## 6. Advanced Features

### 6.1 Hybrid Search and Neural Reranking

Traditional vector-only retrieval can sometimes miss exact technical terms or identifiers.

Butterfly combines semantic and lexical retrieval to improve search coverage.

The retrieval process consists of:

1. Dense vector search.
2. BM25 keyword search.
3. Reciprocal Rank Fusion.
4. Cross-Encoder reranking.
5. Relevant context selection.

This approach combines semantic understanding with exact keyword matching.

### 6.2 Strict Factual and Synthesis Modes

Butterfly provides two response strategies.

**Strict Factual Mode — Rule A**

Designed for questions requiring document-grounded factual answers.

- Prioritizes explicitly supported information.
- Avoids unsupported assumptions.
- Uses retrieved context as the basis for answers.
- Can acknowledge when the available documents do not contain the requested information.

**Synthesis and Creative Mode — Rule B**

Designed for transforming document knowledge into useful outputs.

Examples include:

- Generate 50 questions from study materials.
- Create flashcards.
- Prepare interview questions and answers.
- Summarize lengthy documents.
- Create structured study notes.
- Generate topic-based explanations.

The objective is to create useful outputs while keeping them grounded in the available knowledge.

### 6.3 Multi-Model Fallback Architecture

Butterfly is designed to reduce dependency on a single model endpoint.

The documented generation configuration includes:

- Google Gemini as a supported provider.
- Multiple Gemini model fallback candidates.
- AgentRouter as an alternative provider.
- DeepSeek model access through the AgentRouter integration.

When a configured model encounters rate limits or availability problems, the backend can attempt supported alternatives.

> The exact provider priority, model identifiers, and fallback sequence should be configured according to the current backend implementation and `.env.example`.

### 6.4 Multi-Tenant User Isolation

Privacy is a fundamental part of Butterfly's architecture.

Each user's knowledge workspace is logically isolated.

Key mechanisms include:

- User-specific document metadata.
- User-scoped vector retrieval.
- Authenticated API operations.
- Individual conversation threads.
- Isolated message histories.
- Account-associated Drive credentials.

For vector retrieval, the user filter is applied using metadata such as:

```python
where={"user_id": current_user}
```

This helps prevent one user's indexed content from appearing in another user's retrieval results.

### 6.5 Multimodal Gemini Vision OCR & Scanned PDF Extraction

Butterfly natively ingests image files (`.png`, `.jpg`, `.jpeg`, `.webp`) and scanned documents through **Google Gemini Vision** multimodal models (`gemini-3.5-flash-lite` with automatic fallback to `gemini-3.8-flash`).

Key capabilities include:

- **Verbatim Text Extraction:** Transcribes printed, handwritten, and photographic text accurately.
- **Table Preservation:** Formats complex data grids directly into Markdown tables.
- **Visual Diagram Interpretation:** Flowcharts, architecture diagrams, and infographics are translated into structured bracketed annotations (`[Diagram: ...]`) preserving system relationships and metrics.
- **Scanned PDF Fallback:** When a PDF page contains no digital text or fewer than 30 characters, Butterfly renders the page at 150 DPI via PyMuPDF (`fitz`) and automatically routes it through Gemini Vision OCR.

### 6.6 Live Web Search & Real-Time Hybrid Grounding

To answer questions about current events, breaking releases, or topics outside uploaded documents, Butterfly includes **Live Web Search** accessible via a toggle in the chat interface.

Key architectural features:

- **Zero-Key Primary Search:** Uses DuckDuckGo HTML parser and `ddgs` to fetch clean snippets, titles, and URLs with zero subscription cost or API key requirement.
- **Enterprise Fallback:** Automatically switches to Tavily AI Search when `TAVILY_API_KEY` is provided in `.env`.
- **Hybrid Context Synthesis:** When both local documents and web search are active, Butterfly balances evidence from private uploads with live internet search results.
- **Source Link Cards:** Every web citation is verified and presented with a dedicated `WEB` pill and an external link opening directly to the source article.

---

## 7. Technology Stack

### Frontend

- **React 18:** Component-based UI
- **Vite:** Frontend development and build tooling
- **React Router:** Client-side navigation
- **Motion & GSAP:** UI animations
- **MDX:** For documentation

### Backend

- **Python3.13:** Backend development
- **FastAPI:** REST API framework
- **Uvicorn:** ASGI server
- **Pydantic:** Data validation
- **SQLAlchemy 2.0:** Database ORM

### AI and Retrieval

| Technology            | Purpose                                |
| --------------------- | -------------------------------------- |
| Sentence Transformers | Dense embedding generation             |
| all-MiniLM-L6-v2      | Semantic embedding model               |
| ChromaDB              | Vector database                        |
| rank-bm25             | Keyword retrieval                      |
| Cross-Encoder         | Semantic reranking                     |
| DuckDuckGo / ddgs     | Zero-key live web search               |
| Tavily Search         | Real-time search fallback              |
| Google Gemini         | LLM generation & Vision OCR            |
| AgentRouter           | Alternative model-provider integration |
| DeepSeek              | Model access through AgentRouter       |

### Data and Storage

| Technology          | Purpose                        |
| ------------------- | ------------------------------ |
| PostgreSQL          | Production relational database |
| SQLite              | Local development database     |
| ChromaDB            | Persistent vector storage      |
| Google Drive API v3 | Cloud document integration     |

### Document Processing

| Technology             | Purpose                                           |
| ---------------------- | ------------------------------------------------- |
| PyMuPDF (`fitz`)       | PDF text extraction & OCR page rendering          |
| Google Gemini Vision   | Multimodal OCR for images (.png, .jpg, .webp, etc) |
| docx2txt               | DOCX text extraction                              |
| BeautifulSoup4         | HTML parsing                                      |
| Recursive chunking     | Document segmentation                             |

### Infrastructure and Deployment

| Technology                 | Purpose                     |
| -------------------------- | --------------------------- |
| Docker                     | Backend containerization    |
| Cloudflare Pages           | Frontend hosting            |
| Cloudflare Pages Functions | API reverse proxy           |
| Hugging Face Spaces        | Docker-based API deployment |
| AWS EC2                    | Alternative backend hosting |

---

## 8. Database Architecture

Butterfly uses relational and vector storage for different types of application data.

### Relational Database

PostgreSQL is used for production, while SQLite supports local development.

The relational database manages:

- User accounts.
- Authentication sessions.
- Conversation threads.
- Chat messages.
- Source metadata.
- Google OAuth credentials.

### Vector Database

ChromaDB stores document embeddings and associated metadata.

It supports:

- Persistent vector collections.
- Semantic similarity search.
- User-scoped retrieval.
- Document-level metadata filtering.

### Storage Workflow

```mermaid
flowchart TB
    A["Application Data"] --> B["SQLAlchemy ORM"]
    B --> C[("PostgreSQL")]
    B --> D[("SQLite - Local Development")]

    E["Document Chunks"] --> F["Embedding Model"]
    F --> G[("ChromaDB")]

    E --> H["BM25 Index"]
```

---

## 9. Primary API Endpoints

Butterfly exposes REST APIs through FastAPI.

### Authentication

| Method | Endpoint                 | Description                               |
| ------ | ------------------------ | ----------------------------------------- |
| GET    | `/login/google/url`      | Generate Google sign-in authorization URL |
| GET    | `/login/google/callback` | Handle Google sign-in callback            |
| POST   | `/auth/register`         | Create an account                         |
| POST   | `/login`                 | Authenticate an existing user             |
| GET    | `/auth/me`               | Retrieve the current user profile         |
| POST   | `/auth/logout`           | End the authenticated session             |

### Document Ingestion

| Method | Endpoint                | Description                                                          |
| ------ | ----------------------- | -------------------------------------------------------------------- |
| POST   | `/ingest/files`         | Upload and index documents & images (`.pdf`, `.docx`, `.png`, etc.)   |
| POST   | `/ingest/jobs/files`    | Start background document & image indexing with OCR                   |
| GET    | `/ingest/jobs/{job_id}` | Retrieve background job progress                                     |
| POST   | `/ingest/url`           | Extract and index a public web page                                  |
| GET    | `/ingest/sources`       | List indexed sources                                                 |
| POST   | `/ingest/unindex`       | Remove indexed source content                                        |

### Google Drive Integration

| Method | Endpoint         | Description                                       |
| ------ | ---------------- | ------------------------------------------------- |
| GET    | `/auth/url`      | Generate Drive OAuth authorization URL            |
| GET    | `/auth/callback` | Handle Drive OAuth callback                       |
| GET    | `/drive/files`   | Browse supported Google Drive files & images      |
| POST   | `/drive/sync`    | Synchronize selected Drive documents & images     |

### RAG and Conversation

| Method | Endpoint                 | Description                                                  |
| ------ | ------------------------ | ------------------------------------------------------------ |
| POST   | `/query`                 | Submit a query (with optional `web_search`) for JSON answer  |
| POST   | `/query/stream`          | Stream an AI response (with optional `web_search`) using SSE |
| GET    | `/threads`               | Retrieve conversation threads              |
| POST   | `/threads`               | Create a conversation thread               |
| GET    | `/threads/{id}/messages` | Retrieve messages from a thread            |

### API Documentation

FastAPI provides an interactive OpenAPI interface.

```text
http://localhost:8000/docs
```

---

## 10. Built-in Documentation Hub

Butterfly includes a dedicated documentation experience accessible directly from the frontend.

**Local URL:**

```text
http://localhost:5173/docs
```

---

## 12. Quickstart

Follow these instructions to run Butterfly locally.

### Prerequisites

Make sure the following tools are installed:

| Requirement | Version               |
| ----------- | --------------------- |
| Python      | 3.13                  |
| uv          | Latest stable         |
| Node.js     | 22                    |
| npm         | Included with Node.js |
| Git         | Latest stable         |

You will also need an API key from a supported LLM provider.

### Step 1 — Clone the Repository

```bash
git clone https://github.com/codewithdhruba01/Butterfly.git

cd Butterfly
```

### Step 2 — Configure Environment Variables

Create a local environment file:

```bash
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Add the required model-provider configuration to `.env`.

For example:

```env
LLM_PROVIDER=google
GOOGLE_API_KEY=your_google_api_key

FRONTEND_URL=http://localhost:5173
ENV=development
PORT=8000
```

Use the exact variable names supported by your current `.env.example`.

Google OAuth credentials are additionally required for Google sign-in and Google Drive integration.

### Step 3 — Install Backend Dependencies

```bash
uv sync --dev
```

### Step 4 — Install Frontend Dependencies

```bash
npm --prefix frontend ci
```

### Step 5 — Start the Backend

Open your first terminal:

```bash
uv run uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

The backend will be available at:

```text
http://localhost:8000
```

### Step 6 — Start the Frontend

Open a second terminal:

```bash
npm --prefix frontend run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

### Step 7 — Access Butterfly

Open the application in your browser.

| Service                | URL                        |
| ---------------------- | -------------------------- |
| Frontend               | http://localhost:5173      |
| Backend                | http://localhost:8000      |
| API Documentation      | http://localhost:8000/docs |
| Built-in Documentation | http://localhost:5173/docs |

---

## 13. Environment Configuration

Butterfly uses environment variables to manage application settings, database connections, model providers, and external integrations.

Start with the repository's `.env.example` file.

| Variable                   | Purpose                                                     |
| -------------------------- | ----------------------------------------------------------- |
| `DATABASE_URL`             | PostgreSQL or SQLite connection string                      |
| `LLM_PROVIDER`             | Select the configured LLM provider                          |
| `GOOGLE_API_KEY`           | Google AI API credential, if required by the implementation |
| `AGENTROUTER_API_KEY`      | AgentRouter API credential                                  |
| `AGENTROUTER_MODEL`        | Configured AgentRouter model                                |
| `BUTTERFLY_SESSION_SECRET` | Secret used for session security                            |
| `FRONTEND_URL`             | Frontend application origin                                 |
| `GOOGLE_CLIENT_ID`         | Google OAuth client ID                                      |
| `GOOGLE_CLIENT_SECRET`     | Google OAuth client secret                                  |
| `GOOGLE_APP_REDIRECT_URI`  | Google sign-in callback URL                                 |
| `GOOGLE_REDIRECT_URI`      | Google Drive OAuth callback URL                             |
| `BUTTERFLY_DATA_DIR`       | Persistent application data directory                       |
| `CHROMA_PERSIST_DIR`       | Optional ChromaDB persistence location                      |

**Important:** The exact required variables and accepted values are defined by the application's current environment configuration. Do not commit real credentials or `.env` files.

---

## 14. Deployment Architecture

Butterfly supports containerized backend deployment and separately hosted frontend delivery.

### Supported Deployment Components

| Component           | Hosting                    |
| ------------------- | -------------------------- |
| Frontend            | Cloudflare Pages           |
| API Proxy           | Cloudflare Pages Functions |
| Backend             | Hugging Face Docker Space  |
| Alternative Backend | AWS EC2                    |
| Production Database | Managed PostgreSQL         |
| Vector Storage      | Persistent ChromaDB volume |

### Deployment Workflow

```mermaid
flowchart TB
    U["User Browser"] --> CF["Cloudflare Pages"]
    CF --> FN["Cloudflare Pages Functions"]

    FN --> API["FastAPI Backend"]

    API --> DB[("Managed PostgreSQL")]
    API --> CHROMA[("Persistent ChromaDB")]
    API --> LLM["LLM Provider"]
    API --> DRIVE["Google Drive API"]

    API --> FN
    FN --> CF
    CF --> U
```

### Deployment Steps

1. Build the React frontend for production.
2. Deploy the frontend to Cloudflare Pages.
3. Configure Pages Functions to proxy `/api/*` requests.
4. Deploy the FastAPI backend using Docker.
5. Configure a persistent storage volume for ChromaDB and required runtime data.
6. Connect a managed PostgreSQL database.
7. Configure production environment variables.
8. Update Google OAuth callback URLs.
9. Verify health endpoints and application functionality.

### Deployment & Setup Documentation

For detailed setup and deployment instructions, refer to:

- [Setup Guide](docs/SETUP_GUIDE.md)
- [Supabase Database Setup Guide](docs/SUPABASE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

---

## 15. Security and Privacy

Butterfly is designed around authenticated and user-scoped knowledge workspaces.

### Authentication

- Email and password authentication.
- Google OAuth sign-in.
- Session-based authentication.
- Protected API operations.

### Data Isolation

- User-specific document metadata.
- User-filtered vector retrieval.
- Account-scoped conversation history.
- Isolated source management.

### Application Security

- CSRF validation for protected mutations.
- Secure session configuration.
- Protected OAuth credentials.
- Environment-based secret management.
- HTTPS for production deployments.

### Data Protection Guidelines

Never commit the following files or information:

- `.env` files.
- API keys.
- OAuth client secrets.
- Database files.
- Uploaded private documents.
- Vector-store data.
- Session secrets.

Review repository changes and secret exposure before every public release.

---

## 16. Testing and Evaluation

Butterfly includes automated testing and RAG evaluation workflows.

### Backend Tests

```bash
uv run pytest -q
```

### Frontend Tests

```bash
npm --prefix frontend test
```

### Frontend Production Build

```bash
npm --prefix frontend run build
```

### Dependency Lock Validation

```bash
uv lock --check
```

### RAGAS Evaluation

Butterfly provides a RAGAS-based evaluation command for measuring retrieval and generation quality.

Install evaluation dependencies:

```bash
uv sync --group evaluation
```

Check available options:

```bash
uv run python evaluation/ragas_eval.py --help
```

Run the sample evaluation:

```bash
uv run python evaluation/ragas_eval.py \
  --dataset evaluation/testset.sample.json \
  --user-id YOUR_USER_ID \
  --top-k 3
```

### Recommended Quality Checks

Run the following before submitting changes:

```bash
uv lock --check
uv run pytest -q
npm --prefix frontend test
npm --prefix frontend run build
git diff --check
```

---

## 19. Contributing

Contributions are welcome!

Whether you want to fix bugs, improve retrieval quality, enhance the frontend, improve documentation, or introduce new integrations, your contributions can help make Butterfly better.

## 20. License

Butterfly is distributed under the **Apache License 2.0**.

See [LICENSE.md](LICENSE.md) for the complete license terms.

---

## 21. Acknowledgements

Butterfly builds upon the work of several open-source technologies and developer communities.
