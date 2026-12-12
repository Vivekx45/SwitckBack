# ⚡ Switchback — AI-Powered Career Development Platform

<div align="center">

**Turn Career Confusion Into a Clear, Actionable, Industry-Ready Journey.**

[![Stack](https://img.shields.io/badge/Stack-MERN%20%2B%20Vite-3b82f6?style=for-the-badge)](https://github.com/Vivekx45/SwitckBack)
[![AI](https://img.shields.io/badge/AI-Gemini%203.8%20Flash-10b981?style=for-the-badge)](https://ai.google.dev/)
[![Database](https://img.shields.io/badge/Database-MongoDB%20Atlas-00ed64?style=for-the-badge&logo=mongodb&logoColor=black)](https://www.mongodb.com/atlas)
[![Auth](https://img.shields.io/badge/Auth-Google%20OAuth%20%2B%20JWT-f59e0b?style=for-the-badge)](https://developers.google.com/identity)

*Built for **UnsaidTalks Hackathon 2026** — Moving beyond generic career advice to a full-lifecycle AI career companion from zero to hired.*

</div>

---

## 🎥 Working Demonstration Recording

> **Mandatory Hackathon Demo:** Watch Switchback live in action — from Landing & Demo ID login, Dual-Mode AI Chat Onboarding, "Where You Stand" Radar & 5-Min Skill Quiz, to Personalized Roadmaps, Project Workshop, ATS Resume Studio, and Live AI Mock Interviews.

<video src="./assets/switchback-demo.mp4" controls width="100%" poster="">
  Your browser does not support embedded video. <a href="./assets/switchback-demo.mp4">Download / Watch Demo Video (MP4)</a>.
</video>

* 🎬 **Direct Repo Video:** [`assets/switchback-demo.mp4`](./assets/switchback-demo.mp4) *(4.26 MB, 720p H.264)*
* 🔗 **Google Drive Video Link (Mandatory per Guidelines):** **[▶ Watch on Google Drive](https://drive.google.com/file/d/1L-2v7mFvZb2iKkE856RNsGYsLZr5HPn1/view?usp=sharing)**

---

## 🚨 The Challenge We Solve

Students and fresh graduates today face **career paralysis**:
* Scattered tutorials, generic roadmaps, and unstructured advice leave them unsure of **where they stand**.
* They don't know **which skills are actually missing** for their target roles in 2026.
* Even after learning, they lack **verified skill feedback, portfolio project guidance, ATS resume scoring, and real mock interview practice**.

**Switchback** bridges the entire gap — acting as an intelligent, adaptive career companion that takes a student from *"I don't know where to start"* all the way to **interview-ready**.

---

## ✨ Complete Feature Suite (Zero to Hired)

### 1. 🔐 Multi-Option Authentication & Evaluator Fast-Track
* **Sign in as User:** One-click **Google OAuth 2.0** or **Gmail + Password** (`bcrypt` + `JWT`).
* **Evaluator Demo Account:** Instant **Unique Demo ID** login so judges and selectors can test every AI feature immediately without personal signup — persisted in MongoDB Atlas.

### 2. 🧠 Dual-Mode Smart Onboarding (With Mode Switching)
* **Mode A — Structured Multi-Step Form:** 4-step guided wizard collecting education, skills + proficiency, interests, career goal, learning style, weekly hours, and target timeline.
* **Mode B — AI Chat Counselor:** Conversational onboarding where **Gemini 3.8 Flash** extracts structured profile fields from natural English and asks smart follow-ups.
* **Switch Anytime + Confirmation Card:** Persistent *Switch Mode* button and editable summary card so AI guidance is always grounded in accurate data.

### 3. 📊 "Where You Stand" Command Center & AI Career Discovery
* **Career Readiness Score (`0–100%`) & Learning Streak:** Instant baseline calculation comparing current skills against industry benchmarks.
* **AI Career Discovery (For Undecided Students):** Recommends Top 3–5 trending 2026 tech roles with match %, salary ranges, market demand, and interactive AI Q&A.
* **Skill Radar Chart & Priority Gap Report:** Interactive Recharts spider graph (*You vs. Industry Benchmark*) + Top Strengths + prioritized skill gaps.
* **5-Minute AI Skill Verification Quiz:** Dynamically generates 5 role-relevant MCQs, grades answers with explanations, and recalibrates your Readiness Score & Radar Chart in real time.
* **Daily/Weekly Program Tasks & Study Calendar:** Interactive To-Do checklist synced with an interactive calendar and progress bar.
* **24/7 AI Career Mentor Quick-Chat:** Context-aware floating assistant that knows your exact profile, gaps, and pending tasks.

### 4. 🗺️ Personalized Week-by-Week Learning Roadmap
* Adaptive multi-week curriculum (**Foundation → Core → Advanced → Portfolio & Hiring**) tailored to your `weeklyHours` and `targetTimeline`.
* Includes curated free resources, milestone checkpoints, interactive topic completion checkboxes, and one-click AI regeneration.

### 5. 💻 Project Workshop & Portfolio Tracker
* AI-curated **Beginner, Intermediate, and Advanced** practical projects with tech stacks, learning outcomes, and expandable **step-by-step build guides**.
* Track project status (`Recommended` → `In Progress` → `Completed`) and attach live GitHub repository links.

### 6. 🎤 AI Mock Interview Suite
* Practice **Technical**, **Behavioral (STAR)**, or **Mixed** interviews tailored to your target role.
* Real-time per-question AI feedback & scoring (`0–100`), progressive follow-up questions, and a final Hiring Readiness Summary.

### 7. 📄 AI Resume Studio
* **ATS Resume Analyzer:** Paste your resume to get an instant `0–100` ATS compatibility score, strengths, missing keywords, and bullet-point rewrites.
* **Auto-Generate Draft:** One-click ATS-friendly resume draft generated directly from your Switchback profile and completed projects.

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    U[Student / Evaluator Browser] --> FE[React 19 + Vite + Tailwind + Recharts]
    FE -->|JWT + Axios Interceptor| MW[Express Security, Rate Limit & DB Guard]
    MW --> API[REST APIs: Auth, Onboarding, Dashboard, Quiz, Roadmap, Projects, Interview, Resume]
    API --> AI[Google Gemini 3.8 Flash\nStrict JSON + Retry + Fallback]
    API --> DB[(MongoDB Atlas Cluster\n10 Mongoose Models)]
```

---

## 🤖 AI Tools, APIs & Tech Stack Used

| Layer | Technologies & Services |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, Recharts, Lucide React, Motion, React Router v7 |
| **Backend** | Node.js, Express.js 5, `jsonwebtoken`, `bcryptjs`, Custom Error/Security/Rate-Limit Middleware |
| **Database** | MongoDB Atlas (`mongoose` 9) — 10 unified collections (`User`, `Profile`, `CareerPlan`, `SkillQuiz`, `RoadmapTask`, `ActivityLog`, `LearningRoadmap`, `ProjectItem`, `InterviewSession`, `ResumeReport`) |
| **AI Engine** | **Google Gemini API (`gemini-3.8-flash`)** via `@google/generative-ai` with strict JSON schema prompting, markdown-fence sanitization, automatic retry, and demo fallback resilience |
| **Authentication** | **Google OAuth 2.0** (`@react-oauth/google` + `google-auth-library`), Email/Password, Unique Demo ID |

---

## Run with Docker Compose

From the repository root, run:

```bash
docker compose up
```

Open **http://localhost:8080**. Compose builds the React frontend, serves it alongside the Express API, and starts a private MongoDB instance. Email and demo sign-in work on first startup. MongoDB records and the automatically generated session-signing key persist in named volumes across restarts.

For live Gemini responses or Google sign-in, add the corresponding values to a **root `.env`** file. Both settings are optional.

```dotenv
GEMINI_API_KEY=your_gemini_api_key
GOOGLE_CLIENT_ID=your_google_oauth_web_client_id
```

For Google sign-in, register `http://localhost:8080` as an authorized JavaScript origin. To use another local port, set `APP_PORT` in the same file and update the Google origin accordingly. After changing source files or the Google client ID, run `docker compose up --build`.

On Linux, if Docker reports that creating a `veth` pair is unsupported, add `COMPOSE_FILE=compose.yaml:compose.host.yaml` to the root `.env` and run the same startup command. This fallback binds both services to loopback and uses port 27093 for MongoDB. Set `LOCAL_MONGO_PORT` if that port is occupied.

Use `docker compose ps` to check startup status, `docker compose logs -f app` for API logs, and `docker compose down` to stop the stack and keep your data.

## ⚙️ Local Setup & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/Vivekx45/SwitckBack.git
cd SwitckBack
```

### 2. Install Dependencies (`pnpm`)
```bash
cd Database && pnpm install
cd ../Backend && pnpm install
cd ../Frontend && pnpm install
```

### 3. Configure Environment Variables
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

### 4. Run Both Servers
* **Terminal 1 (Backend with `nodemon`):**
  ```bash
  cd Backend
  pnpm dev
  ```
* **Terminal 2 (Frontend):**
  ```bash
  cd Frontend
  pnpm dev
  ```
* Open **`http://localhost:5173`** in your browser.

---

<div align="center">

**Built with ❤️ for students navigating their tech careers — Switchback (2026)**

</div>
