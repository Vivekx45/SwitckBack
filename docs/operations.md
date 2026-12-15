# Local release and recovery

## Release checks

Run the [isolated regression suite](../IMPLEMENTATION_PLAN.md#reproduce-the-current-checks). The GitHub Actions workflow also builds the app image, mounts the isolated runner socket and runs the browser check. It has no deployment step.

For a local browser run, start an empty disposable MongoDB on loopback port 57423. The script starts a separate API on port 57821 and creates two demo users in a timestamped test database. Stop the disposable database afterwards. Build the web client with VITE_API_URL set to /api. Run `node apps/api/test/browser.cjs` from the root with playwright-core available in NODE_PATH and Edge on Windows or Playwright Chromium on Linux. The check includes keyboard navigation, two viewport widths, a tailored version, sign-out, account switching, offline navigation and 24 authenticated dashboard reads at concurrency six.

Before an external release, check real iOS and Android installation, microphone permission and denial, cached app updates, and representative sustained load. On an authorized environment, `node apps/api/scripts/check-providers.js --live` verifies SMTP authentication and sends one synthetic Gemini request. It sends no email. Verify actual delivery separately with a designated test mailbox. Rotate credentials exposed in chat before hosting.

## Data and recovery

The active roadmap remains a single document per student. Confirmation archives the previous roadmap, tasks, project records and result summaries in PlanHistory keyed by user and version. Earlier previews remain available. Same-role evidence intentionally informs a refreshed roadmap. A career change sets a new evidence cutoff. Unknown historical associations cannot be reconstructed from scores. Summary updates on quiz submission are replayable on the next authenticated request.

The web app assigns each write an operation key. Protected routes reject reuse for approximately 24 hours. Network retries reuse the same key. A new manual submission is a new operation. Check the saved state after an ambiguous failure. Public sign-in and OTP routes use their own challenge and retry rules.

The default milestone requires a score of 80 and at least 60% coverage. MIN_EVIDENCE_COVERAGE changes the coverage requirement. The admin view shows aggregate counts for the last 30 active UTC dates. No prompts or account IDs are stored in provider counters.

## Backfill and rollback

Set MONGO_URI to the intended database in the operator environment. Use a backup and stop competing writes before applying changes. The script skips unowned records and writes an exclusive journal of identifiers, timestamps and assigned values. Store it outside the repository. Run the following modes separately. Replace the journal path with a private writable path.

```sh
node apps/api/scripts/versions.js dry-run
node apps/api/scripts/versions.js apply /private/plan.versions.jsonl
node apps/api/scripts/versions.js dry-run
```

Compare counts. The second dry run should have no candidates. Rollback unsets only journaled version fields on records with matching owner, value and timestamp. Inspect skipped records individually.

```sh
node apps/api/scripts/versions.js rollback /private/plan.versions.jsonl
```

PAUSE_PHASES accepts comma-separated phase numbers. The route groups are defined in apps/api/services/rollout.js. For example, 8 pauses practice submissions and project changes. Reads, consent withdrawal and private sharing revocation remain available. Some reads create derived state. These controls do not freeze the database. Restart only the app after changing the configuration.

The previous running app’s code, installed dependencies and built frontend were packaged into switckback-app:before-phase-6 on the same Node base. The recovery image excludes runtime environment variables and mounted state. Its 23 local regression tests passed. To revert the running code while retaining MongoDB and runner volumes, tag it as the current image and recreate only the app.

```sh
docker tag switckback-app:before-phase-6 switckback-app:latest
docker compose up -d --no-build --no-deps --wait --force-recreate app
```

Verify /api/health and account ownership after rollback. Keep new records for reconciliation. The image rollback does not undo user edits or database backfills.

## Hosting boundary

The current application relies on a persistent API process for review jobs and reminders, a private Unix socket for Python and SQL execution, and MongoDB. Plan the frontend host, API, database and worker separately before deployment. Never expose the runner socket or API credentials to the browser.
