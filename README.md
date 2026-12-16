<div align="center">

# SwitchBack

**Turn a target role into a weekly study plan, a portfolio and an interview strategy.**

[![Switchback checks](https://github.com/Vivekx45/SwitckBack/actions/workflows/checks.yml/badge.svg)](https://github.com/Vivekx45/SwitckBack/actions/workflows/checks.yml)
[![React 19](https://img.shields.io/badge/React-19-154737)](apps/web/package.json)
[![Node.js 24](https://img.shields.io/badge/Node.js-24-154737)](Dockerfile)
[![MongoDB 8](https://img.shields.io/badge/MongoDB-8-154737)](compose.yaml)

[**Open SwitchBack ↗**](https://switchback-nine.vercel.app/) · [**Run locally**](#quick-start) · [**Project report (PDF)**](SwitchBack_Final_Major_Project_Report.pdf)

![SwitchBack landing page showing the trail from career discovery to interview preparation](docs/media/landing.png)

[Product tour](#product-tour) · [Readiness](#readiness-and-coverage) · [Quick start](#quick-start) · [Configuration](#configuration) · [Architecture](#architecture) · [Development](#development-and-testing)

</div>

SwitchBack helps students and early-career developers decide what to work on next. A missed quiz question can lead to a scheduled review, a coding exercise and a new assessment. When you find a job opening, you can compare it with a saved résumé and practice explaining the projects behind your skills.

## Product tour

On the [hosted app](https://switchback-nine.vercel.app/), select **Build my path**. Verify your email with a six-digit code or use Google sign-in when available. Complete your profile through the guided form or a conversation. To explore with sample data, [start a local demo](#quick-start).

| Goal | Where to start | What you can do |
| --- | --- | --- |
| Choose a role | Career discovery | Compare suggested careers against your interests and experience, then choose a target role. |
| Find skill gaps | Overview | Read the skill radar, take a quiz and compare recent attempts for the same role. |
| Plan a week | Roadmap → Study planner | Select **Add to tasks** on a topic, set a reminder and pin work that must stay on its date. |
| Practice a skill | Practice & portfolio | Run Python or SQL against sample input, then submit for grading across additional cases. |
| Demonstrate your work | Projects → Practice & portfolio | Link a public GitHub repository, review a specific revision and publish selected work. |
| Tailor a résumé | Resume Studio | Choose active or completed projects, edit the draft, compare saved versions and export a PDF. |
| Rehearse an interview | Mock Interview | Practice with a job description or a reviewed project. Review technical and communication feedback separately. |
| Track an opening | Applications | Compare a posting with a résumé, record stage changes and turn notes into follow-up tasks. Apply on the employer’s site. |

<details>
<summary><strong>Walk through a week as a data analyst candidate</strong></summary>

1. **Monday** — Take a SQL quiz. If joins are a weak spot, open **Study planner** and review the suggested revision date.
2. **Wednesday** — Add the relevant roadmap topic to your tasks. Pin it before previewing a lighter workload for the rest of the week.
3. **Friday** — Practice a query in the SQL lab, then retest the weak topic. Completing the task records activity. The new assessment measures progress.
4. **Before applying** — Paste a job description into **Applications** and confirm the required skills. Check the wording against your résumé, then rehearse how you used SQL in a project. Matching uses literal terms, so check synonyms yourself.

</details>

<details>
<summary><strong>Get mentor guidance or change career paths</strong></summary>

The AI mentor draws on your goals, tasks, scores and feedback. Inspect the evidence behind a suggestion and confirm the task before scheduling it. You can review or clear remembered goals in the mentor panel.

When you switch roles, preview the new plan and select matching completed topics and tasks to retain. SwitchBack archives the previous plan and keeps earlier assessments separate from the new role.

</details>

<details>
<summary><strong>Share a portfolio, request feedback or join a placement drive</strong></summary>

- **Portfolio** — Drafts stay private until you publish. Anyone with the link can view the selected snapshot. Unpublishing disables the current link.
- **Community** — Join a study group or share an individual project with a mentor for seven days. You can revoke access earlier.
- **Placement drives** — Students opt in separately for each drive. Officer reports show aggregate data only when at least five students participate.
- **Settings** — Manage your profile and time zone, convert a demo account, export personal data or delete your account.

</details>

## Readiness and coverage

**Readiness** averages the available scores using the weights below. **Coverage** tells you how much of the full assessment those scores represent. Missing components carry no weight until they have evidence.

| Skills | Projects | Interviews | Roadmap | Résumé | Consistency | Communication |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 25% | 25% | 20% | 10% | 10% | 5% | 5% |

For example, a skills score of **80** alone gives **80/100 readiness at 25% coverage**. Add a project score of **90** and readiness becomes **85/100 at 50% coverage**. The score stays provisional until coverage reaches 100%. Use it to choose what to assess next. It cannot predict hiring outcomes.

<details>
<summary><strong>What counts as project evidence?</strong></summary>

A project needs at least **80/100 on each** of three checks for the same role.

1. A graded exercise matching the language of a reviewed Python or SQL file.
2. An AI review of selected files from a public GitHub revision.
3. A technical or mixed interview about that same review revision.

The project score combines **40% review** and **60% interview**. The same interview is excluded from the technical interview average to avoid double counting.

You can preview the repository structure without sending source excerpts to Gemini. AI analysis uses excerpts from up to three files you explicitly select. Review them for sensitive information first. SwitchBack does not execute the linked repository.

[Readiness calculation](apps/api/services/workspace.js) · [Project credit rules](apps/api/routes/practice.js) · [Feature guide](docs/features.md)

</details>

## Quick start

With Docker and Docker Compose running, start the app, MongoDB and the practice runner from the repository root.

```sh
docker compose up -d --build
docker compose ps
```

1. Wait for the services to become healthy. The [health endpoint](http://localhost:8080/api/health) returns `"dbConnected": true` once MongoDB connects.
2. Open [localhost:8080](http://localhost:8080), choose **Explore demo** and enter a demo ID. The public build hides this option.
3. Use sample information and finish onboarding. **Anyone with your demo ID can reopen the workspace.**

<details>
<summary><strong>Try it locally — run your first SQL exercise</strong></summary>

Open **Practice & portfolio → Practice lab**. Filter by **SQL** and choose **Count passing grades**. The sample has three scores — 60, 89 and 42. How many meet the passing mark of 60?

```sql
SELECT COUNT(*) FROM grades WHERE score >= 60;
```

Select **Run sample**. The expected result is **2**. Change `>=` to `>` and run it again to see why the boundary matters. Restore `>=` before choosing **Submit for grading**. Sample runs do not affect readiness.

</details>

Run `docker compose down` to stop the stack. Named volumes retain the database and the session-signing key generated on first use.

## Configuration

The local demo and bundled practice runner work without external API keys. To connect other services, copy [.env.example](.env.example) to the root `.env` **only if you don’t already have one**. Keep credentials out of Git and browser-exposed `VITE_*` variables.

| Feature | Docker configuration |
| --- | --- |
| AI guidance, assessments, interviews and résumé analysis | Set `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey). |
| Email signup, recovery and email changes | Set `SMTP_USER` and `SMTP_APP_PASSWORD` for Gmail, or configure `MAIL_ENDPOINT`, `MAIL_TOKEN` and `MAIL_FROM`. |
| Google sign-in | Set `GOOGLE_CLIENT_ID` and register `http://localhost:8080` as an authorized JavaScript origin. |
| Organization administration | Set `ADMIN_EMAIL` to the administrator’s verified address, then open **Community → Administration**. |

Run `docker compose up -d` after runtime changes. Add `--build` after changing application code or the Google client ID. See the [environment reference](docs/environment.md) for port overrides and direct development.

<details>
<summary><strong>Troubleshoot startup, missing assessments and reminders</strong></summary>

| Symptom | What to check |
| --- | --- |
| Health endpoint returns 503 | Check `docker compose ps` and `docker compose logs --tail=80 app mongo` for connection errors. |
| AI assessments are unavailable | Check the Gemini configuration. Existing results are preserved during outages. Use **Explore career paths** to retry discovery. |
| Practice controls are disabled | Check `docker compose logs --tail=80 runner`. The standalone Node.js API needs a configured runner for grading. |
| No reminder email arrives | Task reminders appear in the dashboard. Email delivery is for account flows. |

</details>

## Architecture

The React client calls Express under `/api`. The API handles authentication, stores progress through Mongoose and sends practice submissions to a separate runner.

```mermaid
flowchart TD
    Web["React 19 · Vite · Tailwind CSS"] -->|/api| API["Node.js 24 · Express 5"]
    API -->|Mongoose| DB[("MongoDB")]
    API --> Services["Gemini · GitHub · Google sign-in · Email"]
    API -->|Practice submissions| Runner{"Grading environment"}
    Runner -->|Local socket| Local["Docker worker · Python and SQLite"]
    Runner -->|Vercel| Hosted["Vercel Sandbox"]
    Runner -->|Configured override| External["Judge0-compatible service"]
```

| Layer | Local Docker Compose | Vercel deployment |
| --- | --- | --- |
| Web and API | Express serves the built client and API on localhost port 8080. | [Vercel configuration](vercel.json) serves static assets and routes API calls to [the function entry point](api/index.js). |
| Persistence | MongoDB 8 stores data in a named volume. | Configure `MONGO_URI` for a reachable database such as MongoDB Atlas and a stable `JWT_SECRET` for sessions. |
| Practice | A network-disabled Python worker receives cases over a shared socket. Each SQL run uses an in-memory SQLite database. | The [runner adapter](apps/api/services/runner.js) uses Vercel Sandbox by default. Set `RUNNER_URL` to override it. |

**Deployment note** — Queued reviews and reminder checks rely on a running API process. Verify background processing before relying on these features in a serverless deployment. The bundled worker is intended for local practice. See the [operations guide](docs/operations.md) for release and recovery steps.

## Development and testing

For hot reload, use **Node.js 24**, **pnpm 10** and a running MongoDB instance. Run these commands from the repository root.

```sh
pnpm --dir packages/database install --frozen-lockfile
pnpm --dir apps/api install --frozen-lockfile
pnpm --dir apps/web install --frozen-lockfile
```

Follow the [development guide](docs/development.md) to set `MONGO_URI` and `JWT_SECRET` in `apps/api/.env`. Start each service in its own terminal.

| Service | Command | Default URL |
| --- | --- | --- |
| Express API | `pnpm --dir apps/api dev` | [Health check](http://localhost:5000/api/health) |
| Vite client | `pnpm --dir apps/web dev` | [localhost:5173](http://localhost:5173) |

### Verification

| Check | How to run it |
| --- | --- |
| Production web build | `pnpm --dir apps/web build` |
| API regression suite | Follow the [disposable MongoDB instructions](IMPLEMENTATION_PLAN.md#reproduce-the-current-checks). The [tests](apps/api/test/regression.test.js) cover account flows, scoring, plan transfers, grading and sharing permissions. |
| Browser and concurrency checks | See the [Playwright script](apps/api/test/browser.cjs) and [CI setup](.github/workflows/checks.yml) for Chromium and database requirements. |

[GitHub Actions](https://github.com/Vivekx45/SwitckBack/actions/workflows/checks.yml) runs regression tests with the Docker worker and browser checks on pushes and pull requests. Deployment is separate.

### Repository map

| Path | Start here for |
| --- | --- |
| [apps/web](apps/web/) | [React entry and routing](apps/web/src/App.jsx), [dashboard views](apps/web/src/components/dashboard/) and the [service worker](apps/web/public/sw.js) |
| [apps/api](apps/api/) | [Express server](apps/api/server.js), [routes](apps/api/routes/), [services](apps/api/services/) and [tests](apps/api/test/) |
| [apps/runner](apps/runner/) | [Isolated practice worker](apps/runner/runner.py) |
| [packages/database](packages/database/) | [MongoDB connection](packages/database/db.js) and [Mongoose models](packages/database/models/) |
| [docs](docs/) | [Feature behavior](docs/features.md), [environment settings](docs/environment.md) and [operations](docs/operations.md) |

---

Built for the **UnsaidTalks Hackathon 2026** · [Back to top ↑](#switchback)
