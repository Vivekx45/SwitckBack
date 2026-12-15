# Phase 4 — Employment preparation

[Plan index](../IMPLEMENTATION_PLAN.md) · Provisional choices. Requires account ownership, role evidence and selected projects. The manual job tracker can ship before automated project reviews.

## 1. Resume versions and export

Add ResumeVersion for editable structured sections, template, selected project IDs, role, creation time and parent version. Link ResumeReport to the exact version reviewed. Extend ResumeStudioView with save, compare, restore as copy, preview and PDF export. POST /resumes/versions creates an immutable version. GET /resumes/versions lists owned versions. GET /resumes/versions/:id/pdf renders a selectable-text PDF with safe links.

Check page breaks, long names, missing sections, text extraction and unselected projects. Keep imported documents, DOCX export and cover letters as optional extensions pending scope decisions.

## 2. Saved jobs and matching

Paste description → confirm extracted requirements → match evidence → choose revision or preparation.

- POST /jobs stores a student-supplied role, employer, source URL, description and deadline. POST /jobs/:id/match compares a selected resume version and skill evidence. Store JobMatch with requirement text, priority, evidence references, unknowns and timestamp.
- Build JobMatchView with required and preferred requirements, supporting excerpts and missing evidence. Distinguish missing resume wording from unassessed skills. Explain any percentage with the actual requirement counts. Avoid predicting selection.
- Route gaps to a suggested retest or manual roadmap addition. Offer a tailored copy of the resume. Test ambiguous requirements, unsupported claims, stale resume versions and empty descriptions.

## 3. Interviews and voice

Extend InterviewSession with selected resume version, job, project review, weak skill IDs and question source. POST /interview/start validates all references. Add a setup preview and allow removing any source. Reuse answer feedback and store separate technical and communication rubrics. GET /interview/history supports pagination and reopening an owned session.

Offer optional microphone input with explicit consent, an editable transcript and text fallback. Discard raw audio after transcription. If recognition fails, keep typed content. Build company practice packs only from dated sources and label generated questions as practice. Test denied permissions, interrupted answers, unavailable scoring and deleted sources.

## 4. Application tracking

Add Application and ApplicationEvent. POST /applications links a job and exact resume version. PATCH /applications/:id records status, date and notes. GET /applications supports filters and calendar dates. Preserve stage history and allow skipped rounds, withdrawals and corrections.

Show saved, preparing, applied, assessment, interview, offer and rejection stages. Reuse Phase 2 reminders for deadlines. Offer a review when the student records feedback. Never infer a rejection reason or submit an application automatically.

**Exit check** — Save a job, find an unsupported requirement, produce a reviewed PDF, complete a targeted interview and track a follow-up. Updating the main resume must leave the application copy unchanged.
