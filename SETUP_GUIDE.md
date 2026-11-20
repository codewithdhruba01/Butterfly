# 🦋 Butterfly AI — Complete Step-by-Step Setup Guide

This guide walks you through setting up and running **Butterfly AI** locally from scratch, including Python backend, React frontend, LLM configuration, and Google OAuth (for Google Sign-In and Google Drive sync).

---

## 📋 Table of Contents
1. [System Prerequisites](#1-system-prerequisites)
2. [Project Architecture Overview](#2-project-architecture-overview)
3. [Environment Configuration (.env)](#3-environment-configuration-env)
4. [Google OAuth & Google Drive Setup (Detailed)](#4-google-oauth--google-drive-setup-detailed)
5. [Backend Setup (FastAPI & Python)](#5-backend-setup-fastapi--python)
6. [Frontend Setup (Vite & React)](#6-frontend-setup-vite--react)
7. [Running the Full Application](#7-running-the-full-application)
8. [Common Errors & Troubleshooting](#8-common-errors--troubleshooting)

---

## 1. System Prerequisites

Ensure you have the following installed on your machine:

- **Python**: Version `3.11` to `3.13` ([Download Python](https://www.python.org/downloads/))
- **Node.js**: Version `18.0.0` or higher ([Download Node.js](https://nodejs.org/))
- **Git**: Installed and configured ([Download Git](https://git-scm.com/))
- **Package Manager**: `npm` (comes with Node.js) and `pip` (or `uv`)

Check your installations in your terminal:
```bash
python --version   # Should output Python 3.11.x - 3.13.x
node --version     # Should output v18.x.x or higher
npm --version      # Should output v9.x.x or higher
```

---

## 2. Project Architecture Overview

Butterfly is a high-performance **Retrieval-Augmented Generation (RAG)** platform:

- **Backend**: FastAPI (`http://localhost:8000`)
  - **Vector Database**: ChromaDB (stored locally in `./chroma_store`)
  - **Relational Database**: SQLite locally (or PostgreSQL / Supabase for production)
  - **Embeddings & Reranker**: SentenceTransformers / Hugging Face models running on CPU/GPU
- **Frontend**: React 18 + Vite + TailwindCSS (`http://localhost:5173`)
- **LLM Integrations**: Google Gemini API or AgentRouter

---

## 3. Environment Configuration (.env)

The root folder requires a `.env` file for configuration.

1. If you don't have a `.env` file yet, copy from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*

2. Open `.env` in your code editor. Here are the core variables:

```ini
# ==============================================================================
# 1. LLM Provider Configuration
# ==============================================================================
# Set your primary LLM provider: "google" or "agentrouter"
LLM_PROVIDER=google

# If using Google AI Studio (Recommended for free/fast Gemini models):
GOOGLE_API_KEY=your_gemini_api_key_here
GOOGLE_LLM_MODEL=gemini-2.5-flash
GOOGLE_LLM_FALLBACK_MODELS=gemini-2.5-flash-lite,gemini-1.5-flash

# If using AgentRouter:
AGENTROUTER_API_KEY=your_agentrouter_api_key_here
AGENTROUTER_BASE_URL=https://agentrouter.org/v1
AGENTROUTER_MODEL=deepseek-v4-flash

# ==============================================================================
# 2. Session & Security
# ==============================================================================
# Random 32+ character string for signing session cookies
BUTTERFLY_SESSION_SECRET=super-secret-random-key-change-this-in-production-12345

# Frontend URL (Used for CORS and Cookie configuration)
FRONTEND_URL=http://localhost:5173

# ==============================================================================
# 3. Database (Optional for local development)
# ==============================================================================
# If DATABASE_URL is omitted or commented out, Butterfly automatically uses local SQLite!
# DATABASE_URL=postgresql://postgres:password@localhost:5432/butterfly

# ==============================================================================
# 4. Google OAuth (Google Login & Google Drive Sync)
# ==============================================================================
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your_client_secret_here
GOOGLE_APP_REDIRECT_URI=http://localhost:8000/login/google/callback
GOOGLE_REDIRECT_URI=http://localhost:8000/auth/callback
```

> [!TIP]
> **Getting a Google Gemini API Key**: Visit [Google AI Studio](https://aistudio.google.com/app/apikey) to generate a free Gemini API key and paste it as `GOOGLE_API_KEY`.

---

## 4. Google OAuth & Google Drive Setup (Detailed)

To enable **"Sign in with Google"** and **"Google Drive Document Sync"**, configure credentials in Google Cloud Console.

### Step 4.1: Create a Google Cloud Project
1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Log in with your Google account.
3. In the top navigation bar, click the project dropdown and select **New Project**.
4. Name the project `Butterfly-App` and click **Create**.

---

### Step 4.2: Configure OAuth Consent Screen
1. In the left sidebar, navigate to **APIs & Services** ➔ **OAuth consent screen**.
2. Select User Type: **External** (allows any Google account to sign in) and click **Create**.
3. **App information**:
   - **App name**: `Butterfly`
   - **User support email**: Select your email address.
   - **Developer contact information**: Enter your email address.
   - Click **Save and Continue**.
4. **Scopes**:
   - Click **Add or Remove Scopes**.
   - Select the following scopes:
     - `.../auth/userinfo.email`
     - `.../auth/userinfo.profile`
     - `openid`
     - `https://www.googleapis.com/auth/drive.readonly` *(Required for Google Drive document import)*
   - Click **Update** and then **Save and Continue**.
5. **Test users**:
   - Since your app will be in "Testing" status, only added test users can log in.
   - Click **+ Add Users** and type your Google email address (and any other emails you want to test with).
   - Click **Save and Continue**.

---

### Step 4.3: Enable the Google Drive API
1. In the left sidebar, click **APIs & Services** ➔ **Enabled APIs & services**.
2. Click **+ ENABLE APIS AND SERVICES** at the top.
3. Search for **Google Drive API**.
4. Click on **Google Drive API** and click **Enable**.

---

### Step 4.4: Create OAuth 2.0 Client Credentials
1. In the left sidebar, click **APIs & Services** ➔ **Credentials**.
2. At the top, click **+ CREATE CREDENTIALS** ➔ **OAuth client ID**.
3. Fill in the form:
   - **Application type**: Select `Web application`.
   - **Name**: `Butterfly Local Client`
   - **Authorized JavaScript origins**:
     - Click **+ ADD URI** and add: `http://localhost:5173`
     - Click **+ ADD URI** and add: `http://localhost:8000`
   - **Authorized redirect URIs** *(⚠️ MUST match exactly, no trailing slash)*:
     - Click **+ ADD URI** and add: `http://localhost:8000/login/google/callback` *(Used for user sign-in)*
     - Click **+ ADD URI** and add: `http://localhost:8000/auth/callback` *(Used for Google Drive sync)*
4. Click **Create**.
5. A popup will show:
   - **Client ID** (e.g. `123456789-abcdef.apps.googleusercontent.com`)
   - **Client Secret** (e.g. `GOCSPX-xyz123456789`)
6. Copy both values.

---

### Step 4.5: Paste Credentials into `.env`
Open your `.env` file and set:
```env
GOOGLE_CLIENT_ID=your_copied_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_copied_client_secret_here
GOOGLE_APP_REDIRECT_URI=http://localhost:8000/login/google/callback
GOOGLE_REDIRECT_URI=http://localhost:8000/auth/callback
```

---

## 5. Backend Setup (FastAPI & Python)

The backend runs on Python with FastAPI, ChromaDB, and SentenceTransformers.

### Step 5.1: Create & Activate Virtual Environment
Open a terminal in the root `Butterfly` directory:

**Windows (PowerShell):**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux:**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

*(You will see `(.venv)` in your terminal prompt).*

### Step 5.2: Install Dependencies
Install all required packages from `pyproject.toml`:
```bash
pip install -e .
```
*Or if using `uv`: `uv sync`*

### Step 5.3: Start FastAPI Backend Server
Run the server with Uvicorn:
```bash
uvicorn backend.main:app --reload --port 8000
```

Verify backend:
- Server runs at: [http://localhost:8000](http://localhost:8000)
- Interactive API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)
- Health check: [http://localhost:8000/health/live](http://localhost:8000/health/live)

---

## 6. Frontend Setup (Vite & React)

Open a **new terminal window** (keep the backend terminal running).

### Step 6.1: Navigate to Frontend Directory
```bash
cd frontend
```

### Step 6.2: Install NPM Packages
```bash
npm install
```

### Step 6.3: Start Frontend Dev Server
```bash
npm run dev
```

Open your browser at:
👉 **[http://localhost:5173](http://localhost:5173)**

---

## 7. Running the Full Application

For day-to-day development, keep two terminals open:

| Service | Command | URL |
| :--- | :--- | :--- |
| **Backend** | `uvicorn backend.main:app --reload --port 8000` | `http://localhost:8000` |
| **Frontend** | `npm --prefix frontend run dev` | `http://localhost:5173` |

### Testing Your Setup:
1. Open `http://localhost:5173` in your browser.
2. Click **Sign In** in the top navbar.
3. Test **Google Sign In** (or create an account with email/password).
4. Go to **Data Center** (`/chat/data`) and try uploading a PDF, DOCX, or syncing from Google Drive.
5. Ask questions in the chat to test RAG retrieval and answers with citations.

---

## 8. Common Errors & Troubleshooting

### ❌ Error: `Google OAuth credentials are not configured.`
- **Cause**: `GOOGLE_CLIENT_ID` or `GOOGLE_CLIENT_SECRET` in `.env` are empty or commented out with `#`.
- **Fix**: Open `.env`, make sure there is no `#` at the beginning of the lines, paste your credentials, and restart the backend.

---

### ❌ Error: `redirect_uri_mismatch`
- **Cause**: The redirect URI in Google Cloud Console does not match what the backend sent.
- **Fix**: In Google Cloud Console ➔ Credentials ➔ Your Web Client:
  - Check **Authorized redirect URIs**.
  - Must include: `http://localhost:8000/login/google/callback`
  - Must include: `http://localhost:8000/auth/callback`
  - Ensure there is **no trailing slash** (do not write `/callback/`).

---

### ❌ Error: `Access blocked: App has not completed the Google verification process`
- **Cause**: Your OAuth consent screen is in "Testing" mode, and the account you are signing in with is not on the test user list.
- **Fix**: In Google Cloud Console ➔ **OAuth consent screen** ➔ **Test users**, click **+ Add Users** and add your Gmail address.

---

### ❌ Error: First query or upload takes 15–30 seconds
- **Cause**: On the very first run, SentenceTransformers automatically downloads the embedding and reranking models (`all-MiniLM-L6-v2` and `ms-marco-MiniLM-L-6-v2`) from Hugging Face into your local cache.
- **Fix**: This is normal. Subsequent queries and uploads will be fast and cached locally.

---

### ❌ Frontend tests failed
To verify the frontend test suite:
```bash
npm --prefix frontend test
```
All tests should pass.

---

Happy building with Butterfly AI! 🦋
