# LeetAI — GenAI-Powered Intelligent Course Builder and Personalized Tutor

<div align="center">

[![Frontend](https://img.shields.io/badge/Frontend-Next.js%2016-black?style=for-the-badge&logo=next.js)]()
[![Backend](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi)]()
[![Database](https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge&logo=mongodb)]()
[![Vector Database](https://img.shields.io/badge/Vector%20Database-Qdrant%20Cloud-red?style=for-the-badge)]()
[![LLM](https://img.shields.io/badge/LLM-Google%20Gemini-4285F4?style=for-the-badge&logo=google)]()
[![Architecture](https://img.shields.io/badge/Architecture-RAG-orange?style=for-the-badge)]()
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)]()

**An AI-driven adaptive learning platform that conducts conversational onboarding, builds structured personalized roadmaps from ranked YouTube resources, generates on-demand module study packs, and provides a Qdrant-backed RAG AI Tutor grounded in video transcripts and study notes.**

</div>

---

## Table of Contents

- [Introduction](#introduction)
- [Problem Statement](#problem-statement)
- [Core Features](#core-features)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [System Workflow](#system-workflow)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Offline Verification Scripts](#offline-verification-scripts)
- [Future Enhancements](#future-enhancements)
- [Contributors](#contributors)
- [Acknowledgements](#acknowledgements)
- [License](#license)

---

## Introduction

The exponential growth of online educational content has transformed how people learn, yet learners still struggle with fragmented playlists, inconsistent quality, lack of structured sequencing, and no integrated doubt-solving support tailored to the videos they are watching.

**LeetAI** solves this by unifying two core capabilities in a single full-stack platform:

1. **Intelligent Course Architect** — Gathers learner constraints conversationally, generates a module-wise curriculum, discovers and ranks YouTube tutorials via YouTube Data API v3, and streams course assembly in real time over SSE.
2. **Personalized RAG AI Tutor & Study Pack Generator** — Generates on-demand notes, flashcards, interactive quizzes, and mini-projects per module, and indexes YouTube transcripts + notes into **Qdrant Cloud** for grounded, citation-backed Q&A.

---

## Problem Statement

Despite abundant free learning content online, there is no unified system that automatically creates a personalized, time-bound, goal-oriented roadmap from live video resources while simultaneously offering context-aware tutoring and study materials grounded in those exact resources.

---

## Core Features

### Conversational Onboarding & Profiling
- Natural language goal intake with strict JSON state-machine orchestration (`gemini-2.5-flash`)
- Interactive UI cards for skill level, goals, time availability, learning style, YouTube channel preferences, accessibility/language constraints, and motivation
- Automatic multi-field extraction from long descriptive prompts

### YouTube Resource Discovery & Multi-Factor Ranking
- Two-pass LLM course planning (module skeleton + targeted search queries → final curated roadmap)
- Live YouTube Data API v3 search + metadata enrichment (`snippet`, `contentDetails`, `statistics`)
- Multi-factor ranking (`ranking.py`) combining module/topic/query relevance, preferred duration fit, view count, favorite/avoid channels, subtitle availability, freshness, and title-diversity penalties
- Language-aware search parameter mapping (`English`, `Hindi`/`Hinglish`, etc.)

### Real-Time Course Streaming & Persistence
- Server-Sent Events (SSE) progress streaming (`planning` → `youtube` → `finalizing` → `indexing` → `success`)
- Persistent saved courses dashboard (`/my-courses`) and refresh-safe `/course?id=<course_id>` viewer
- Per-module completion tracking with a live course progress bar persisted in MongoDB

### On-Demand Module Study Materials
- **Executive Summary & Markdown Notes** generated from module learning outcomes and fetched YouTube transcripts
- **Interactive Flashcards** with flip-to-reveal answers
- **Interactive MCQ Quizzes** with instant answer validation, explanations, score percentage, and retake support
- **Hands-On Mini-Project / Assignment** with deliverables and estimated completion time
- Cached in MongoDB per module and automatically indexed into Qdrant Cloud

### Qdrant Cloud RAG Personalized Tutor
- Fetches YouTube transcripts via `youtube-transcript-api` and chunks course/module metadata, transcripts, and generated notes
- Embeds chunks using Gemini Embeddings and stores them in **Qdrant Cloud** with payload indexes (`course_id`, `module_index`, `source_type`)
- Auto-indexes older or unindexed courses on the first tutor question
- Slide-over AI Tutor drawer with **Current Module** vs **Full Course** scope toggle, Markdown rendering, and clickable video/note source citations

---

## System Architecture

```text
Learner
   │
   ▼
Next.js 16 Frontend (App Router + Zustand + Tailwind CSS)
   ├── /login, /signup     (JWT Auth)
   ├── /chat               (Conversational Onboarding + UI Cards)
   ├── /my-courses         (Saved Roadmaps Dashboard)
   └── /course             (Split-Pane Viewer + Study Pack + RAG Tutor Drawer)
   │
   ▼  (REST + SSE)
FastAPI Backend (Python)
   ├── /auth               (Signup, Login, Profile)
   ├── /chat               (LLM Profile State Machine)
   ├── /course-build       (SSE Orchestrator: Plan -> Discover -> Rank -> Finalize -> Index)
   ├── /courses            (Saved Courses, On-Demand Study Materials, Module Progress)
   └── /tutor              (Qdrant Cloud Indexing & Grounded RAG Q&A)
          │
          ├── Google Gemini 2.5 Flash & Gemini Embeddings
          ├── YouTube Data API v3 & youtube-transcript-api
          ├── MongoDB (Users, Courses, Cached Materials, Progress)
          └── Qdrant Cloud (Chunked Transcripts & Notes Vectors)
```

---

## Technology Stack

### Frontend
- Next.js 16 (App Router)
- React 19 & TypeScript
- Tailwind CSS v4
- Zustand (with `persist`)
- Framer Motion, Lucide React, `react-markdown`, `date-fns`

### Backend
- FastAPI & Uvicorn
- Python 3.10+
- LangChain (`langchain-core`, `langchain-google-genai`)
- Pydantic, `isodate`

### AI, Search & Databases
- **LLM & Embeddings**: Google Gemini (`gemini-2.5-flash`, `gemini-embedding-001` / `text-embedding-004`)
- **Vector Database**: Qdrant Cloud (`qdrant-client`)
- **Primary Database**: MongoDB / MongoDB Atlas (`motor` async driver)
- **Video & Transcripts**: YouTube Data API v3, `youtube-transcript-api`
- **Auth**: `bcrypt`, `pyjwt` (JWT Bearer tokens)

---

## System Workflow

1. The learner signs up/logs in and enters a learning goal in `/chat`.
2. LeetAI extracts known profile fields and prompts for missing details using interactive UI cards.
3. Upon confirmation, `/course-build/start` streams SSE updates as it builds the module skeleton, fetches/ranks YouTube videos, and finalizes the curriculum.
4. Generated courses are saved to MongoDB and their video transcripts + module content are embedded into Qdrant Cloud.
5. Inside `/course`, the learner can watch curated module videos, mark modules complete, generate on-demand **Notes / Flashcards / Quizzes / Projects**, and ask doubts in the **AI Course Tutor** grounded in the course materials.

---

## Project Structure

```text
LeetAI/
│
├── course-builder-backend/
│   ├── app/
│   │   ├── ai/                    # Gemini LLM factory, prompts, strict JSON parser
│   │   ├── api/                   # FastAPI routers (auth, chat, course_build, courses, tutor, health)
│   │   ├── core/                  # Env config, JWT security, logging
│   │   ├── db/                    # Motor async MongoDB connection
│   │   ├── models/                # Document TypedDicts
│   │   ├── repositories/          # MongoDB user & course repositories
│   │   ├── schemas/               # Pydantic request/response schemas
│   │   ├── services/              # Course engine, YouTube client, ranking, transcripts, Qdrant RAG, study materials
│   │   ├── main.py                # FastAPI entrypoint
│   │   └── requirements.txt       # Python dependencies
│   ├── check_course.py            # Offline course & playlist consistency check
│   ├── check_discovery.py         # Offline video metadata merge checks
│   ├── check_ranking.py           # Offline ranking algorithm checks
│   └── .env.example               # Backend environment template
│
├── course-builder-frontend/
│   ├── app/
│   │   ├── (auth)/                # /login and /signup pages
│   │   ├── chat/                  # Conversational onboarding UI, cards & Zustand stores
│   │   ├── course/                # Course viewer, study materials panel, progress & RAG tutor drawer
│   │   ├── my-courses/            # Saved courses dashboard
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx               # Landing page
│   ├── hooks/                     # Auth guard hook
│   ├── store/                     # Global auth store
│   ├── Lib/                       # Utility helpers
│   └── package.json
│
├── docs/                          # Project report & documentation assets
└── README.md
```

---

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/shreyansh-Geek/LeetAI.git
cd LeetAI
```

### 2. Backend Setup (FastAPI)

```bash
cd course-builder-backend
python -m venv venv

# Windows
venv\Scripts\activate
# Linux/macOS
# source venv/bin/activate

pip install -r app/requirements.txt
```

Create `course-builder-backend/.env` (see [Environment Variables](#environment-variables)), then start the backend on **port `8001`**:

```bash
uvicorn app.main:app --reload --port 8001
```

Swagger API docs will be available at `http://localhost:8001/docs`.

### 3. Frontend Setup (Next.js)

In a new terminal:

```bash
cd course-builder-frontend
npm install
npm run dev
```

Open **`http://localhost:3000`** in your browser.

---

## Environment Variables

Create a `.env` file inside `course-builder-backend/`:

```env
GEMINI_API_KEY=your_gemini_api_key
YOUTUBE_API_KEY=your_youtube_data_api_v3_key
MONGODB_URI=mongodb://localhost:27017
JWT_SECRET=your_long_random_jwt_secret

# Qdrant Cloud
QDRANT_URL=https://your-cluster-id.region.aws.cloud.qdrant.io:6333
QDRANT_API_KEY=your_qdrant_cloud_api_key
QDRANT_COLLECTION=leetai_course_chunks

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

*(Optional)* For the frontend (`course-builder-frontend/.env.local`), set `NEXT_PUBLIC_API_URL` if your backend is not on `http://localhost:8001`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8001
```

---

## API Endpoints

| Method | Endpoint | Description |
|------|------|------|
| `POST` | `/auth/signup` | Register a new user |
| `POST` | `/auth/login` | Login and receive JWT access token |
| `GET` | `/auth/me` | Retrieve current authenticated user |
| `POST` | `/chat/` | Process conversational onboarding message & UI cards |
| `POST` | `/course-build/start` | Generate personalized course with SSE progress stream & Qdrant indexing |
| `GET` | `/course-build/my-courses` | List all courses created by the current user |
| `GET` | `/courses` | List user courses |
| `GET` | `/courses/{course_id}` | Retrieve a single course by ID |
| `POST` | `/courses/{course_id}/modules/{module_index}/materials` | Generate (or return cached) module notes, flashcards, quiz & assignment |
| `PATCH` | `/courses/{course_id}/modules/{module_index}/progress` | Toggle module completion status |
| `GET` | `/tutor/status/{course_id}` | Check Qdrant Cloud indexing status and chunk count |
| `POST` | `/tutor/index/{course_id}` | Index/re-index course transcripts & notes into Qdrant Cloud |
| `POST` | `/tutor/ask` | Ask the RAG-grounded AI Tutor (supports optional `module_index` scope) |
| `GET` | `/health/` | Backend health check |

---

## Offline Verification Scripts

Inside `course-builder-backend/`, you can run offline checks without calling external APIs:

```bash
python check_ranking.py
python check_discovery.py
python check_course.py
```

---

## Future Enhancements

- Mobile application support (Android / iOS)
- Multi-language UI & regional-language study material generation
- Persistent tutor chat history & cross-course analytics dashboard
- Exportable PDF study notes & flashcards
- Voice-enabled tutoring & certification generation

---

## Contributors

| Name | Contribution |
|------|------|
| Shreyansh Pandit | Full-Stack Development, AI & RAG Integration, Frontend Development, UI Design |
| Yash Dadlani | Backend Development, API Integration |

---

## Acknowledgements

- Google Gemini
- LangChain
- Qdrant Cloud
- MongoDB Atlas
- YouTube Data API v3

---

## License

The source code may be used, modified, and distributed under the terms of the MIT License.

---

<div align="center">

If this project is helpful to your work, please consider starring the repository.

</div>

