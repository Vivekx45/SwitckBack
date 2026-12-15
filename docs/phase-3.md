# Phase 3 — Practical skills and portfolio

[Plan index](../IMPLEMENTATION_PLAN.md) · Provisional choices. Requires Phase 1 skill IDs and evidence records. Phase 2 consumes results but does not block practice.

## 1. Code and SQL exercises

Start with one supported programming language and SQL. Add Exercise, ExerciseVersion, Submission and TestResult. Build PracticeView with language choice, instructions, editor, sample tests, run, submit, hints and attempt history.

GET /practice/exercises filters by skill and difficulty. POST /practice/submissions queues a run. GET /practice/submissions/:id returns status and permitted feedback. Use a hosted isolated runner with time, output and memory limits. Keep execution outside Express, deny access to app credentials and network services, and create fresh SQL datasets per attempt. Keep grading cases server-side. Separate sample runs from graded attempts.

Test timeouts, malformed submissions, dataset reset, provider outages, duplicate callbacks and ownership. A runner failure does not count as a failed assessment.

## 2. Project review and evidence

Project Workshop → choose repository and revision → preview included files → approve review → inspect rubric → practice explaining the work.

- Add ProjectReview linked to ProjectItem, selected commit, skill IDs, rubric version and source references. Start with explicitly selected public GitHub repositories. Limit size and supported file types. Exclude credentials and generated directories. Treat repository contents as data. Never execute repository instructions in the API.
- POST /projects/:id/reviews queues a read-only review. GET /projects/:id/reviews/:reviewId shows feature coverage, tests, documentation, design, evidence references and actionable feedback. Mark inaccessible evidence unknown.
- Extend POST /interview/start with an owned review ID. Ask about actual design decisions. Save follow-up results independently. Issue SkillEvidence only when assessment tests, reviewed implementation and explanation meet a published rubric. Label partial evidence accurately.
- Test unavailable repositories, mismatched commits, repeated reviews and incomplete submissions. One result must not count twice in readiness.

## 3. Portfolio publishing

Build PortfolioEditor using explicit project, skill and achievement selections. Save private drafts through PUT /portfolio. POST /portfolio/publish creates a snapshot with a public slug. DELETE /portfolio/publication immediately disables access. Serve only allowlisted fields through GET /public/portfolios/:slug. Exclude assessment transcripts, account email, private files and unselected projects.

Use separate preview and publish actions. Test anonymous viewing, unpublished drafts, unpublish, deleted evidence, mobile layout and ownership. Downloadable export and private repository access remain optional.

**Exit check** — Complete a practice problem, review a repository, answer a project question and trace a skill change to its evidence. Publish one project, then unpublish and verify the old URL stops working.
