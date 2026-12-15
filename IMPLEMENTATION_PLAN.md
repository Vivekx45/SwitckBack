# Switchback implementation plan

The five phases build a student journey from choosing a role to preparing for a specific opening. Phase 1 reflects the student's decisions. Phases 2–5 use the proposed defaults. See [current implementation and limitations](docs/features.md) for actual behavior and test coverage. All endpoint names below are relative to /api. New contracts, scoring weights and release gates are proposals.

| Order | Deliverable | Depends on | Exit demonstration |
|---|---|---|---|
| [1](docs/phase-1.md) | Reliable profiles, progress and scoring | Existing Express, React and MongoDB application | Change careers, choose transfers and explain the new readiness breakdown |
| [2](docs/phase-2.md) | Mentor, planning and analytics | Stable skill IDs, activity history and plan versions | Convert a missed question into a suggested review that the student schedules |
| [3](docs/phase-3.md) | Code, projects and portfolio | Skill evidence records and access controls | Review one submission and publish only selected evidence |
| [4](docs/phase-4.md) | Applications, resumes and interview preparation | Profile, approved projects and interview records | Prepare for a saved job and track the outcome |
| [5](docs/phase-5.md) | Community, placements and mobile access | Sharing permissions, application stages and reporting | Revoke sharing and demonstrate that access stops |

## Follow-up phases

| Phase | Local implementation | Verification |
|---|---|---|
| 6 · Data reliability | Version history, pending quiz recovery, idempotency keys and evidence threshold | Interrupted writes, repeated requests and plan changes |
| 7 · Personalized planning | Week view, pinning, suggested moves and reports by version | Keyboard navigation, stale suggestions and version history |
| 8 · Practical assessment | Versioned exercise catalog, queued repository reviews and criteria | Six Docker exercises and simulated GitHub reviews |
| 9 · Placement preparation | Dated practice packs, interview rubrics, PDF links, application dates and corrections | Saved versions, source checks, tracked corrections and interview completion |
| 10 · Release checks | Daily provider counters, phase controls, reversible backfill, CI and browser checks | Local Docker and Edge checks. Hosted CI, live providers and physical devices remain external checks. |

See [operations](docs/operations.md) for rollout limitations. Hosting and deployment are separate from the local phases.

## Connected journey

```mermaid
flowchart TD
  Profile --> Role --> Assessment --> Gaps --> Roadmap
  Roadmap -->|Student adds a topic| Tasks --> Calendar
  Assessment -->|Mistakes| Review -->|Student schedules| Calendar
  Calendar --> Practice --> Evidence
  Projects --> ReviewProject[Project review] --> Evidence
  Projects -->|Selected active or completed| Resume
  Resume --> Application
  Job --> Match --> Interview --> Evidence
  Match --> Gaps
  Interview --> Application --> Outcome
  Evidence --> Breakdown --> Mentor
  Mentor -->|Suggestion for approval| Roadmap
  Outcome -->|Student feedback| Review
```

## Baseline fixes before feature implementation

- Onboarding marks completion after saving the profile, plan and starter tasks. A failed plan can be retried. Offline onboarding leaves readiness unavailable.
- New AI assessments reject fallback scores. Career discovery offers retry. Existing unmarked reports cannot reliably be classified from their numerical values alone.
- The quiz submission uses a conditional database update. Only matching skill tags affect radar domains. Phase 1 replaces the former quiz blend with the weighted calculation.
- Streaks use local calendar days and productive actions. The readiness bar uses percentage width.
- Resume generation accepts selected active or completed project IDs and checks ownership and status.
- Roadmap regeneration preserves matching completions and retains unmatched completed topics separately. The dashboard now offers explicit transfer controls. The legacy regeneration endpoint blocks cross-role replacement of completed work.

## Engineering sequence and release checks

1. Add fields and indexes before switching reads. Backfill in idempotent batches with a dry-run count and export of affected records. Treat old scores without source metadata as legacy. Avoid guessing from specific numbers.
2. Keep the existing routes usable during rollout. Scope all student data by authenticated owner and active plan. Give retried writes an operation ID and enforce uniqueness in MongoDB. The local setup uses standalone MongoDB, so design multi-record updates to resume after failure.
3. Use a versioned evidence record with user, role, skill, source type, source ID, timestamp, score, provenance and rubric version. Separate self-report, practice, assessed and reviewed work. AI estimates and missing results must remain distinguishable.
4. Validate AI response types, ranges and identifiers before saving. Use short timeouts, bounded retries, clear unavailable states and an explicit retry button. Send only the fields needed for the requested operation. Keep uploaded material out of application logs.
5. Run unit tests for calculations, API tests with disposable data, two-account access tests and browser journeys on phone and desktop. Check keyboard access, loading, empty, error and retry states. Use simulated AI in CI and a separate opt-in live check.
6. Enable each phase independently. For rollback, disable new writes, switch reads to the previous version and retain new records for reconciliation. Verify counts and ownership before retiring old fields.

## Reproduce the current checks

Install the three packages using [the development guide](docs/development.md). Run the following in PowerShell from the repository root. The suite creates and removes a random test database on the supplied port.

```powershell
$container = docker run -d --rm -p 127.0.0.1::27017 mongo:8.0
if ($LASTEXITCODE -ne 0) { throw 'Could not start test database' }
try {
  $env:TEST_MONGO_PORT = (docker port $container 27017/tcp).Split(':')[-1]
  node --test apps/api/test/regression.test.js
  if ($LASTEXITCODE -ne 0) { throw 'Regression suite failed' }
} finally {
  docker stop $container
  Remove-Item Env:TEST_MONGO_PORT
}
pnpm.cmd --dir apps/web build
```

The onboarding failure test deliberately simulates an error. The suite does not call Gemini. A production build checks compilation only.
