# Phase 2 — Personalized learning

[Plan index](../IMPLEMENTATION_PLAN.md) · Provisional choices. Requires Phase 1 skill IDs, event history, time zones and plan versions.

## 1. Give the mentor relevant context

Extend AIMentorQuickChat with a context preview, editable remembered goals and a clear-memory control. Store approved facts in MentorMemory with source, owner, scope and expiry. GET and DELETE /mentor/memory manage those facts. Extend POST /dashboard/mentor-chat with recent skill results, current plan, workload, reviewed project outcomes and interview weaknesses. Summarize evidence before sending it to Gemini. Keep raw resumes and full transcripts out of default context.

Return a short recommendation, supporting evidence IDs and optional action proposals. Validate IDs and show **Review suggestion**. A chat message cannot change a plan. Test revoked memory, missing modules, cross-user references and an unavailable AI service.

## 2. Adapt the roadmap and revision queue

New assessment → update skill history → propose review → student chooses date → calendar.

- Add LearningSuggestion with reason, source event, expected plan version, estimated minutes, status and expiry. Create one suggestion per weak skill after assessment or weekly review. Avoid duplicating open work.
- GET /learning/suggestions lists pending items. PATCH /learning/suggestions/:id records dismissal or acceptance. Curriculum changes open Phase 1 comparison. Topic suggestions open the manual task form.
- Build a daily preview from due reviews, missed work, existing deadlines and weekly hours. Show overload explicitly. Preserve pinned work. Never silently move a deadline or create a task.
- Test a fully booked week, zero available days, dismissed recommendations, duplicate events and new goals invalidating old suggestions.

## 3. Calendar and reminders

Replace CalendarWidget's current-month-only view with week and month navigation, date selection, task editing and in-app reminders. GET /dashboard/tasks?from=&to= loads a bounded range. Add due time, planned minutes and reminder preference. A worker schedules Reminder records using unique task-and-due-time keys and cancels stale reminders on completion or reschedule.

Test month boundaries, time-zone changes, overdue work and notification deduplication. External calendar sync, email and push remain optional decisions.

## 4. Trends and weekly review

Build AnalyticsView with readiness and coverage, skill trends, completed work, interviews and resume changes. GET /analytics/trends returns role-scoped series. Aggregate ActivityEvent and ReadinessSnapshot into one WeeklyReport per user, plan and local week. GET /reports/weekly returns counts, changes, weak skills and up to three suggested next actions.

Compute totals in code. Gemini may explain supplied changes but cannot manufacture metrics. Display a factual report even during outages. Test empty weeks, partial data, replayed jobs, late events and version changes.

**Exit check** — A missed SQL question leads to a suggested review. Dismissing it changes no schedule. Accepting opens the manual task form. Completing the task and passing a retest updates analytics and the next mentor response.
