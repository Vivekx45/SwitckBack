# Phase 5 — Community, placements and mobile

[Plan index](../IMPLEMENTATION_PLAN.md) · Provisional choices. Start with permissions and privacy before introducing shared dashboards.

## 1. Access and administration

Add Organization, Membership, ShareGrant and AuditEvent with owner, recipient, resource, scope, expiry and revocation. Check role, organization and grant on each shared read. Default to private. Create AdminView for membership management, moderation queues, provider failures and aggregate AI usage. GET /admin/usage must omit personal prompts and documents. Record administrative changes. Test two colleges, revoked grants, stale sessions and direct requests for another student's records.

## 2. Achievements and groups

Derive Achievement awards from validated activity with a unique user-and-rule key. Use private badges and milestones. Awarding points never changes readiness. Add StudyGroup and opt-in membership through POST /groups and POST /groups/:id/join. Allow leave, mute, report and moderation. Display only shared milestones. Test repeat awards, group departure and blocked members. Leaderboards and peer reviews remain optional.

## 3. Mentor reviews

Students select a project snapshot, choose a mentor and grant review access through POST /shares. GET /mentor/reviews lists permitted work. POST /mentor/reviews/:id/feedback adds rubric comments with attribution. Separate human feedback from AI estimates. Revoking access removes the item and invalidates direct links. Test expiration, unauthorized downloads and deletion. Booking and live sessions are separate scope decisions.

## 4. College placements

POST /organizations/:id/drives records role, requirements, eligibility criteria, dates and source. Build student eligibility details with matched, missing and unknown fields. Let students correct inputs and explicitly opt into a drive. Reuse the Phase 4 application tracker.

GET /organizations/:id/reports returns permitted aggregate participation and training needs. Suppress small groups that could identify individuals. Require explicit student sharing for individual details. Keep private chats, resumes and interview answers inaccessible by default. Test revoked consent, ineligible students, deadline changes and cross-college isolation.

## 5. Mobile access

Start with an installable responsive web app. Add a manifest, icons, install instructions and a service worker limited to versioned static assets. Show offline status and prevent duplicate submissions on reconnect. Exclude authenticated API responses and private documents from shared caches. Test installation, sign-out, account switching, updates and offline navigation on actual mobile browsers.

**Exit check** — A student joins a group, shares one project, receives feedback, opts into a placement drive and revokes access. Confirm private information remains hidden on mentor, college, administrative and mobile views.
