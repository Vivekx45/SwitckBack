# Phase 1 — Reliable student progress

[Plan index](../IMPLEMENTATION_PLAN.md) · Confirmed scope. The exact formula and API contracts are proposed.

## 1. Accounts and profile

1. Reuse the onboarding controls in a Settings page. Load GET /onboarding/profile and save validated changes through PATCH /profile. Edit name, education, skills, interests, goal, objective, timeline, learning style, available hours and time zone. Route role changes through the comparison flow below.
2. Extend User with verified email state and session version. POST /auth/recovery and /auth/reset use generic responses, short-lived single-use hashed tokens and session invalidation. Deliver email through a configured provider. Verify ownership before promoting a demo through POST /auth/convert. Keep the same user ID and reject existing-email collisions.
3. GET /account/export returns a private structured export excluding credentials. DELETE /account requires reauthentication and explicit confirmation. Revoke sessions and links, then remove owned records and uploads through a resumable job. Add ownership tracking for future collections.
4. Test expired and replayed tokens, collision handling, demo progress preservation, export isolation and interrupted deletion. Check the old session cannot read the account.

## 2. Role switching and roadmap regeneration

Profile → compare → select transfers → confirm → new active plan.

- Add CareerPlanVersion and stable IDs for skills and topics. Store the active version on Profile. Move the current unique-per-user roadmap to a unique user-and-version key after assigning a first version. Scope generated tasks, assessments, project recommendations and reports to their source version.
- POST /plans/preview builds a draft without mutating the active plan. Display old and new requirements, matching topics, unmatched work, open tasks and existing project evidence side by side. Show suggested mappings with checkboxes. Require explicit selection before transferring anything.
- POST /plans/confirm receives preview ID, expected version and selected mappings. Validate ownership and compatibility. Prepare records, then conditionally switch the active pointer. Archive previous versions. Cancelling, stale previews and failed AI calls leave the original intact.
- Keep personal projects accessible. Refresh role recommendations, clear stale summary cards and recompute readiness from applicable evidence. Avoid carrying raw scores across unrelated roles.
- Test a switch from backend to data science, same-role regeneration, selecting nothing, cancellation, duplicate confirmation and failure before activation.

## 3. Manual tasks and productive activity

- RoadmapView offers **Add to tasks** for each topic. Open a form for title, date, category and priority. POST /dashboard/tasks accepts an optional topic ID and version. Store the link on RoadmapTask. Show the linked task from either view and prevent accidental duplicates. Completing a task can offer a separate topic confirmation.
- Keep scheduling manual. No topic creates a task without a student action.
- Record successful learning, planning, mentoring, project, assessment, interview and resume actions. Exclude sign-in, viewing, navigation, failed requests, deletion and undo. Count one day per local calendar date. Use a saved zone with browser fallback. A gap resets the current streak.
- Add ActivityEvent with a unique source operation ID for history. Keep ActivityLog as a derived summary. Test midnight, travel, concurrent events, duplicate clicks, expiry and offline retry.

## 4. Assessments, history and revision

- Give each radar domain a stable skill ID. Request question skill IDs constrained to the role catalog. Persist difficulty, explanation, attempt ID, source and per-skill result. Reject unavailable or malformed AI assessments before changing scores.
- Add GET /quiz/history with role, skill and cursor filters. Provide attempt details, explanations, missed questions, trend and a retest button. POST /quiz/generate accepts a skill ID and difficulty range.
- Start at the student's current level. As a first rule, promote after two strong attempts at 80% or above, reduce difficulty below 50% and otherwise maintain it. Offer revision after 1, 3, 7 and 14 days. A miss returns the skill to the first interval. The student decides which reviews become tasks.
- Store a graded attempt once. Rebuild derived summaries from attempts if a write fails. Test out-of-order requests, retries, unrelated skills, partial coverage and stale role IDs.

## 5. Percentage-based readiness

| Component | Proposed weight | Input |
|---|---:|---|
| Technical skills | 25% | Role-required skill assessments and coding tests |
| Practical projects | 25% | Reviewed project rubric |
| Interviews | 20% | Technical answers and problem solving |
| Roadmap | 10% | Completed required topics |
| Resume | 10% | Current role's latest valid review |
| Consistency | 5% | Productive days against planned days, capped at 100% |
| Communication | 5% | Separate explanation and structure rubric |

Compute sum of component score times weight divided by assessed weight. Show coverage separately. For example, 80 in skills and 60 in projects gives 70/100 with 50% coverage. With no valid inputs show **Awaiting assessment**. Label partial results provisional. Do not infer a hiring probability. Keep communication distinct from technical interview marks. Use a configurable minimum evidence threshold before displaying any readiness milestone.

Add ReadinessSnapshot with component values, evidence IDs, coverage, date and formula version. GET /dashboard/readiness explains each contribution and change. Recompute on evidence updates, removals and role switches. Compare the new formula with existing results before enabling it. Test zero versus missing, all seven weights, identical replay, offline AI and evidence removal.

## 6. Resume and assessment reliability

Keep student-selected active and completed work visible with status. Recheck ownership and status at draft time. Review proposed claims against supplied evidence before export. Reject unselected projects, unconfirmed metrics and fabricated achievements. Clearly label AI estimates and keep the last valid report during an outage.

**Exit check** — A returning demo student converts the account, edits availability, retakes one skill, manually adds a topic, compares two roles, keeps selected work and sees the score breakdown. Simulate an outage at every AI step and verify previous scores survive.
