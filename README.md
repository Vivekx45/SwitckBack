# Switchback — AI-Powered Career Development Platform

> **UnsaidTalks Hackathon 2026** | From Career Confusion to Industry-Ready

Switchback is an intelligent, full-stack **MERN + Gemini AI** career companion that helps students understand **where they stand**, **where they want to go**, and **what they need to do next** — guiding them from foundational skill assessment all the way to mock interviews and ATS resume optimization.

---

## 🎥 Working Demonstration Recording
* **Live Demo Video (Google Drive):** `[PASTE YOUR GOOGLE DRIVE VIDEO LINK HERE BEFORE SUBMISSION]`

---

## 🚀 Key Features Implemented

1. **Landing Page & Multi-Option Authentication**
   * **Sign in as User:** Google OAuth 2.0 one-click login + Email (Gmail) & Password (JWT + bcrypt).
   * **Evaluator Demo Account:** Instant **Unique Demo ID** login so evaluators can test the full AI experience without personal signup.
2. **Dual-Mode Smart Onboarding**
   * **Structured Form Mode:** 4-step wizard capturing education, skills + proficiency, interests, career goal, weekly hours, and timeline.
   * **AI Chat Counselor Mode:** Natural conversational onboarding where Gemini AI extracts structured profile data and asks smart follow-ups.
   * **Switch Anytime:** Persistent Back / Switch Mode button + editable Profile Confirmation Card.
3. **"Where You Stand" Command Center & AI Career Discovery**
   * **Goal-Aware Banner:** Readiness Score (`0–100%`) and Learning Streak tracker.
   * **AI Career Discovery (for Undecided Students):** Recommends Top 3–5 trending 2026 tech careers with salary ranges, market demand, and interactive AI Q&A.
   * **Skill Radar Chart & Gap Report:** Visual Recharts Radar comparing current skills vs. industry benchmarks + prioritized skill gaps.
   * **5-Minute AI Skill Verification Quiz:** Dynamic 5-question MCQ assessment that grades answers and recalibrates Readiness Score & Radar data.
   * **Daily/Weekly Tasks & Study Calendar:** Interactive To-Do checklist synced with an interactive calendar and progress bar.
   * **24/7 AI Career Mentor Quick-Chat:** Context-aware assistant knowing the student's profile, gaps, and pending tasks.
4. **Personalized Learning Roadmap**
   * Week-by-week structured curriculum (Foundation → Core → Advanced → Portfolio & Hiring) with curated free learning resources, milestones, and topic completion tracking.
5. **Project Workshop & Portfolio Tracker**
   * AI-curated Beginner, Intermediate, and Advanced projects with step-by-step build guides, status tracking, and GitHub repository linking.
6. **AI Mock Interview Practice Suite**
   * Interactive Technical, Behavioral (STAR), and Mixed mock interviews with per-question AI feedback, scoring, and final hiring readiness summary.
7. **AI Resume Studio**
   * ATS Resume Analyzer (score `0–100`, strengths, missing keywords, bullet improvements) + one-click AI Resume Draft Generator from the student's profile and projects.

---

## 🛠️ Tech Stack, AI Models & Third-Party Services

* **Frontend:** React 19, Vite, Tailwind CSS, Recharts, Lucide React, Motion
* **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`
* **Database:** MongoDB Atlas (`mongoose`)
* **AI Model & API:** Google Gemini API (`gemini-3.8-flash` via `@google/generative-ai`) with strict JSON schema prompting, retry, and fallback resilience
* **Authentication:** Google OAuth 2.0 (`@react-oauth/google` + `google-auth-library`)

---

## ⚙️ Local Setup Instructions

### Prerequisites
* Node.js 18+ & `pnpm`
* MongoDB Atlas Cluster URI (ensure `0.0.0.0/0` is whitelisted in Atlas Network Access)
* Google Gemini API Key & Google OAuth Client ID

### 1. Install Dependencies
```bash
cd Database && pnpm install
cd ../Backend && pnpm install
cd ../Frontend && pnpm install
```

### 2. Configure Environment Variables
Create `Backend/.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_uri
GEMINI_API_KEY=your_gemini_api_key
GOOGLE_CLIENT_ID=your_google_oauth_client_id
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

Create `Frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

### 3. Run Development Servers
* **Backend:** `cd Backend && pnpm dev` (runs on `http://localhost:5000`)
* **Frontend:** `cd Frontend && pnpm dev` (runs on `http://localhost:5173`)
