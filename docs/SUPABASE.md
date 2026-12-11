# Supabase Database Setup Guide

Yeh guide aapko Butterfly project ko **Supabase (Managed PostgreSQL)** ke sath step-by-step connect karne me madad karegi.

---

## Supabase Kyun?

- **Zero Manual Migrations:** Butterfly backend (`src/database.py` + `src/chroma_store.py`) startup ke waqt saari tables aur `document_chunks` (`pgvector`) automatically Supabase ke andar create/verify kar leta hai.
- **Persistent Vectors (`pgvector`):** Document chunks aur Gemini embeddings Supabase Postgres me save rehte hain, isliye server restart ya free tier par data loss nahi hota.
- **Web Table Editor:** Feedback, messages, users, threads aur chunks ko Excel-style web UI me directly browse aur search kar sakte hain.
- **Free & Scalable:** 500 MB cloud database aur automated backups.

> [!NOTE]
> **pgvector Extension Enable Karein (Agar auto-enable na ho):**
> Supabase Dashboard ➔ **Database** ➔ **Extensions** me `vector` enable karein, ya **SQL Editor** me chalayein:
> ```sql
> CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;
> ```

---

## Step 1: Supabase par Naya Project Banayein

1. [https://supabase.com](https://supabase.com) par jayein aur **Sign In** karein (GitHub ya Email se).
2. Dashboard par **"New Project"** button par click karein.
3. Details fill karein:
   - **Name:** `butterfly-db` (ya koi bhi naam)
   - **Database Password:** Ek strong password set karein aur **ise kahin save kar lein** (yeh aage kaam aayega).
   - **Region:** Apne paas ka region select karein (jaise India ke liye `South Asia (Mumbai) - ap-south-1`).
4. **"Create new project"** par click karein. (Project ready hone me 1-2 minute lagte hain).

---

## Step 2: Connection String (URI) Copy Karein

Project ready hone ke baad:

1. Left sidebar ke sabse niche **Settings (Gear Icon ⚙️)** par click karein.
2. **"Database"** section par jayein.
3. Niche scroll karke **"Connection parameters"** / **"Connection string"** dhoondein.
4. **"URI"** tab select karein.
5. **Mode:**
   - **Pooler (Recommended - Port 6543 / 5432):** Agar aap local machine ya cloud se connect kar rahe hain, toh **Session Pooler** sabse reliable rehta hai:
     ```text
     postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
     ```
   - _Example:_
     ```text
     postgresql://postgres.abcdefghijklmnop:MySecretPass123@aws-0-ap-south-1.pooler.supabase.com:6543/postgres
     ```
6. `[YOUR-PASSWORD]` ki jagah apna Step 1 wala real database password daal dijiye.

> [!TIP]
> **Special Characters in Password:**
> Agar aapke password me `@`, `#`, `%`, `$` jaise symbols hain, toh chinta mat kijiye — Butterfly ka `src/database.py` unhe automatically URL-encode kar leta hai.

---

## Step 3: Butterfly `.env` File Update Karein

1. Apne Butterfly project ke root folder me `.env` file kholein.
2. `DATABASE_URL` dhoondein ya file ke end me paste karein:

```env
# Supabase PostgreSQL Database
DATABASE_URL=postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
```

3. Ensure karein ki line ke aage `#` (hash) na ho taaki yeh active rahe.
4. File save karein (`Ctrl + S`).

---

## Step 4: Backend Run Karke Verify Karein

Ab terminal me backend start karein:

```bash
# Agar virtual environment active hai:
python -m uvicorn backend.main:app --reload --port 8000

# Ya uv ke sath:
uv run uvicorn backend.main:app --reload --port 8000
```

### Success Output:

Terminal console me aapko yeh lines dikhengi:

```text
[INFO] Connecting to database: aws-0-ap-south-1.pooler.supabase.com:6543/postgres
[INFO] Database schema verified successfully (PostgreSQL).
```

Iska matlab Butterfly successfully Supabase se connect ho gaya hai aur usne saari tables automatically verify/create kar di hain!

---

## Step 5: Supabase Dashboard Me Data Dekhein

1. [Supabase Dashboard](https://supabase.com/dashboard) me jayein.
2. Left menu me **Table Editor** (table icon) par click karein.
3. Aapko yeh saari tables auto-created milengi:
   - **`feedbacks`** ➔ User ke bheje gaye feedback messages aur ratings.
   - **`messages`** ➔ Chat ke AI aur user messages.
   - **`threads`** ➔ Active chat conversations.
   - **`users`** ➔ Registered users.
   - **`user_sources`** ➔ Ingest kiye gaye documents ki metadata.
   - **`response_feedback`** ➔ Thumbs-up / Thumbs-down ratings.

Aap kisi bhi table par click karke real-time me rows dekh sakte hain, filter kar sakte hain, ya CSV me export kar sakte hain!

---

## Troubleshooting (Agar Koi Issue Aaye)

### 1. `Tenant or user not found`

- **Solution:** Pooler string use karte waqt ensure karein ki username `postgres.[PROJECT-REF]` format me ho, sirf `postgres` na ho.

### 2. `password authentication failed for user`

- **Solution:** Apna Supabase database password dobara check karein. Agar bhool gaye hain, toh Supabase Dashboard ➔ **Project Settings** ➔ **Database** ➔ **Reset database password** par click karke naya password set karein aur `.env` me update karein.

### 3. IPv6 Connection Timeout

- **Solution:** Kuch ISPs (Internet Service Providers) direct IPv6 port 5432 support nahi karte. Is case me **Pooler URI** (`...pooler.supabase.com:6543...`) use karein jo IPv4 par perfectly chalta hai.

### 4. Wapas Local SQLite par switch karna ho toh?

- Agar aapko wapas local computer ke database par switch karna ho, toh `.env` me `DATABASE_URL` ke aage `#` laga dijiye:
  ```env
  # DATABASE_URL=postgresql://...
  ```
  Backend restart karte hi wapas local `data/butterfly.sqlite3` use hone lagega.
