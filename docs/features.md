# Workspace feature guide

These are the implemented flows for the [five-phase plan](../IMPLEMENTATION_PLAN.md). The detailed phase documents describe the wider target and acceptance criteria. This guide records the current boundaries.

## Running the changes

Install the updated dependencies in [development setup](development.md) or rebuild the local Docker app with `docker compose up -d --build app`. The API uses the existing MongoDB connection. Back up shared databases before a rollout. The app adds collections and indexes on startup. It does not rewrite existing reports. Historical records without assessment provenance remain accessible but are excluded from the new evidence calculation.

| Setting | Purpose |
|---|---|
| GEMINI_API_KEY | Live career and resume assessment, interviews, quiz creation, adaptive plan previews and optional review of selected source excerpts |
| SMTP_USER, SMTP_APP_PASSWORD | Gmail address and app password. Uses TLS on smtp.gmail.com port 465. These take priority over the optional HTTP provider. |
| ADMIN_EMAIL | One verified administrator address. Takes priority over ADMIN_USER_ID. Sign in with verified Google, or use Settings → Verify email and set a new password, then sign in again. Open Community → Administration. |
| MAIL_ENDPOINT, MAIL_TOKEN, MAIL_FROM | Alternative server-only HTTPS mail endpoint accepting a bearer token and JSON with from, to (array), subject and text. Use a verified sender. Recovery and conversion require one configured mail provider. |
| RUNNER_URL, RUNNER_TOKEN | Optional override for the bundled Docker runner. Base URL without trailing slash for an isolated Judge0-compatible service supporting synchronous submissions and Python language ID 71. Optional X-Auth-Token. Enforce isolation, network denial, quotas and limits on the provider. Never point it at the main application. |
| ADMIN_USER_ID | MongoDB ID of an existing permanent account. Leave both admin settings empty to disable administration. Find your account ID in Community. Use a trusted, verified account. |

Use the root .env with Docker or apps/api/.env without Docker. Keep these values out of Vite and version control. No external service is provisioned by installing the app. GitHub preview reads public repositories anonymously and is subject to rate limits.

## Email verification

Email signup sends a six-digit code before creating an account or login session. Keep the verification screen open. Use the latest code within five minutes. Resends become available after 60 seconds. Five incorrect entries lock that code. A fresh request replaces the previous code. If registration is interrupted, restart signup after the cooldown.

Forgot password and demo conversion use the same code screen and require a new password. Settings → Change email requires the current password and a code sent to the new address. A successful change signs out all sessions and disconnects the previous Google identity. Google-only users can set a password through Forgot password first. Google sign-in and demo access do not require a signup code.

## 1. Personal workspace

- Settings edits the profile and time zone, converts demo accounts via email verification, exports personal data and permanently deletes an account. A demo ID grants access to the demo workspace. Avoid personal or sensitive work there. Google-only accounts can use recovery to set a password before deletion.
- Career changes from Settings or discovery open a comparison. Roadmap regeneration also opens this preview. Select completed topics by matching title and choose retained tasks when changing roles. Confirmation archives the previous snapshot. Settings shows the most recent 20 archives. Old task and recommendation records can be removed from the live view. The standalone MongoDB writes span multiple collections and do not have transactional rollback. Confirmation checks for stale changes and records a pending transfer. The next authenticated request retries interrupted writes using the same topic IDs.
- Weighted readiness uses the seven weights in [Phase 1](phase-1.md). The denominator is the weight of components with evidence. Coverage indicates which weights are available. A score is a planning aid. A subscore may be based on a single attempt. Assessment tags use normalized comparisons and title matches rather than a universal skills catalog.
- Use Overview to review the last 50 role-specific quiz attempts and retest skills. Use Add to tasks on a roadmap topic to create a linked task. Completion of a task does not automatically certify a skill.

## 2. Study planner

Use Study planner for weekly capacity, reminders, week and month navigation, revision dates and trends. Recent weak quiz results inform new roadmap previews. Reviews are suggested after 1, 3, 7 or 14 days according to recent performance. A minute-by-minute check keeps task reminders, job deadlines and follow-ups in sync. The dashboard shows due items and remembers dismissals. Weekly summaries and score snapshots are calculated on demand. History separates plan versions. The workload preview divides weekly minutes evenly across seven days and suggests moving flexible tasks. Pinned tasks and milestones stay put. Review the date and choose a new reminder before saving. The app has no background email or push schedule. Calendar times follow the browser, while streaks use the saved time zone if set.

The mentor includes saved goals, profile, tasks, recent scores and feedback. Review or clear remembered goals inside the mentor panel. Mentor proposals include evidence references. Review and confirm the task form to schedule work.

## 3. Practice and evidence

Practice & portfolio contains six versioned exercises covering beginner, intermediate and advanced Python and SQL. Compose starts the included Python Alpine runner with networking disabled, a read-only root filesystem, 160 MiB of memory and 0.75 CPU. The API sends one test case at a time via the private practice-socket volume. Each child runs without elevated privileges with a two-second CPU limit, five-second wall-clock limit and 32 KiB output limit. The worker has no Docker socket, app secrets or database mounts. This is for local practice. Use a dedicated hardened execution service for a public multi-tenant deployment. SQL exercises build a new in-memory SQLite dataset inside the isolated Python runner. Samples do not affect readiness. The API stores the exercise version and pass or fail result for each case. After a restart it retries interrupted submissions with a known version and role. Confirm runner compatibility before enabling it for students.

The practice screen submits approved reviews to a MongoDB queue. The app checks for work every two seconds and reclaims interrupted jobs after five minutes. A failed review can be resubmitted from the preview. The API keeps the synchronous option for existing clients.

Save a public GitHub repository on an active or completed project. Preview a revision, inspect the list, then choose a structure-only check or optional AI analysis of up to three explicitly selected public files. Each selected file must be at most 30 KB. Up to 6,000 characters per file go to Gemini. Never select files containing private information or secrets. Switchback does not execute repository code. Filename checks cannot verify implementation quality.

Project credit requires at least 80% each on a graded exercise matching a reviewed Python or SQL file, the AI review and a technical or mixed interview tied to that review revision. The project score combines the review (40%) and interview (60%). The same explanation is excluded from the technical interview average. The trace connects the submission, commit, review and interview. These checks cannot establish authorship.

Portfolio drafts are private until published. The public snapshot contains only the saved public name, introduction, chosen project summaries, eligible GitHub links, selected skill names and chosen earned badges. Publishing creates a new link. Unpublish disables the current link. Anyone with the link can read published content.

## 4. Job preparation

Edit and reorder sections separated by blank lines in Resume Studio. Save confirmed text, compare versions, restore a copy or download a PDF. The Docker build embeds DejaVu and Lohit Devanagari for Latin and Hindi text. Other scripts may lack glyphs. HTTP and HTTPS URLs without embedded credentials become clickable. Automatic checks on generated drafts flag some unsupported numbers, claims and unselected project names. Student review is still necessary. Verify every claim and inspect the PDF before distribution.

In Applications, paste an opening and use the local skill suggestions and confirm terms separated by commas. Prefix optional terms with a question mark. Compare a version to see wording and direct skill evidence separately. Matching uses literal terms and can miss synonyms. Tailor a copy prioritizes existing matches in a comma-separated Skills line. Review the text and confirm claims before saving a new version. The tracker keeps its selected version and stage history. Filter by event, follow-up or deadline date. Correct a stage in History and updates. The most recently entered stage is current, including when you correct an older date. The original entry stays in the correction log. Each note can become a manual follow-up task. It never applies externally. Use Mock Interview to choose source material or resume an earlier session. A posting URL and publication date enable employer-specific practice based on the supplied description. The app does not verify the listing or claim that the employer uses these questions. Optional dictation uses browser speech recognition, which can involve an external browser service. Switchback stores submitted text only.

## 5. Community and installation

A configured administrator can create organizations and assign student, officer and mentor memberships. Members share individual project snapshots for seven days. Mentors can add dated, attributed comments on design and testing. Revoking access stops future reads and comments. Existing copies seen by recipients cannot be recalled. Badges are private unless explicitly shared with a group. Group reports go to the administrator. Officer reports show aggregate participation and training needs only above the five-student threshold. Degree and study year are optional eligibility conditions matched against the student profile. Skills indicate training needs. Each drive needs separate consent. Revocation excludes the student from aggregate reporting for that drive. Rejoining reuses the personal job. Officer deadline changes update linked jobs.

Use the browser install menu on HTTPS or localhost. The production worker caches versioned static assets and displays a reconnect page offline. It never caches authenticated API data. Mobile layouts were checked using desktop Edge viewport emulation. Physical-device installation, microphone recognition and external services still need environment-specific verification.

## Local operations

See the [release checks and recovery guide](operations.md) for migration, rollback and verification instructions.

## Tests

Run the [isolated regression instructions](../IMPLEMENTATION_PLAN.md#reproduce-the-current-checks). Tests use a random MongoDB database, simulated provider responses and no live email. With RUNNER_SOCKET set, an extra integration test grades all six exercises on the local worker. Automated checks cover account lifecycle, records, role changes, scores, study planning, project review, publishing, PDFs, applications, membership and revocation. They do not constitute production load testing or crash recovery verification.
