# Client Management System Project Plan

Last updated: 2026-12-12

## Goal

Deliver a secure, useful CRM for freelancers and small-agency users to manage their own client records, notes, tags, and activity history. The application is intended both as a real product and as a portfolio project, with a verified production deployment on Vercel backed by Supabase.

## Requirements baseline

The current working scope is based on the BRD, PRD, and SRD drafts in `docs/requirements/`. Decisions confirmed by the project owner during intake take precedence over assumptions still marked open in those documents. Technical choices must remain consistent with the SRD or be documented as exceptions.

## Scope

### MVP

- Email-and-password accounts, sign-in, sign-out, password reset, and email confirmation before production access.
- Private, per-user client records. No team workspaces or shared client lists.
- Client create, view, edit, and permanent delete, with name as the only required client field.
- Optional contact details, fixed Lead/Active/Inactive status (Lead by default), user-created tags, and client notes.
- Duplicate handling: block same-email duplicates within the user's records; warn on matching name and company, with an explicit override.
- Server-side validation, search, filters, sorting, pagination, activity history, and dashboard counts.
- Secure self-service account and associated-data deletion. Its privileged server-side path must be designed and security-reviewed before implementation.
- Responsive, accessible UI; fictional demo data and workflow; automated tests, required documentation, and production deployment.

### Out of scope

Team collaboration, invoicing, payments, billing, email/inbox integration, sales pipelines, file attachments, client portals, native mobile apps, offline mode, AI features, and CSV import/export.

## Confirmed decisions

- Audience: freelancers and small agencies, using separate individual accounts.
- Client name is required; other client fields are optional.
- Client deletion is permanent and removes its notes, tag links, and activity.
- Duplicate email is blocked; matching name and company produces a warning that can be overridden.
- Authentication uses email and password; production access requires email confirmation.
- Client statuses are Lead, Active, and Inactive; Lead is the default.
- Dashboard metrics follow the PRD proposal.
- Secure self-service account deletion is included in the MVP.
- Prefer free tiers; no paid service or cost without explicit approval.
- The GitHub repository is public. Do not place secrets, real client data, or credentials in the repository.

## Acceptance criteria

- A user can register, confirm their email as configured, sign in, reset a password, and sign out on the deployed site.
- A user can create, view, update, and permanently delete their own clients and related notes/tags/activity.
- Search, status/tag filters, sorting, and pagination work together and return only the signed-in user's records.
- Duplicate rules are enforced server-side and database constraints protect same-email uniqueness under concurrent requests.
- Activity events are atomic with the changes they describe, and users cannot alter activity history.
- Dashboard counts match the underlying records for the current user.
- Cross-user read, update, delete, and cross-owner tag-link attempts fail in database-backed tests.
- Account deletion safely removes the account's data without exposing a privileged key to the browser.
- Required loading, empty, no-results, success, validation, and error states are usable on mobile and desktop.
- Automated checks, production build, and live critical-flow verification are run and reported truthfully.
- Documentation reflects verified implementation and remaining limitations.

## Milestones

| Milestone | Work | Exit gate | Status |
|---|---|---|---|
| M0: Intake and setup | Confirm scope, inspect repository, record account/service status, create this plan, prepare Git workflow | Supabase project created by owner; technical open questions resolved before affected implementation | In progress |
| M1: Foundation | Scaffold Next.js App Router, TypeScript, Tailwind, test tooling, authentication, migrations, RLS, and protected routes | Authentication works; cross-user isolation tests pass | Not started |
| M2: Client core | Client CRUD, server validation, deletion confirmation, and duplicate handling | Validation and duplicate tests pass | Not started |
| M3: Context | Notes, tags, status, activity history, and account deletion | Each supported activity event is verified; deletion path is security-reviewed | Not started |
| M4: Findability | Search, combined filters, sorting, URL state, and pagination | Combined controls and pagination tests pass | Not started |
| M5: Insight | Dashboard metrics and count-to-filtered-list navigation | Dashboard aggregates match database/list results | Not started |
| M6: Polish and demo | Responsive/accessibility pass, states, fictional seed data, guided demo | Manual QA checklist completed | Not started |
| M7: Release | Production configuration, checks, deployment, runtime review, live verification, final documentation | Critical flows verified on the live URL; limitations documented | Not started |

## Risks and mitigations

- **Cross-user data exposure:** enable RLS on every exposed table, enforce server authorization, and test with at least two users.
- **Privileged account deletion:** isolate the privileged operation to a narrow server-only path, re-authenticate the user, validate ownership, and never expose its key to client code.
- **Activity-trigger authorization:** define a safe trigger privilege model with a fixed search path and ownership checks; test that activity is atomic and cannot be forged.
- **Name/company duplicate race:** decide whether the warning is best-effort or requires serialization; keep email uniqueness database-enforced.
- **Free-tier limits:** avoid paid dependencies, document provider limits, and ask before any action that may incur charges.
- **Deployment blocked by human setup:** keep account/dashboard actions explicit and pause for owner confirmation.
- **Scope growth:** keep the out-of-scope list and defer enhancements until after the MVP release.

## Intake and environment status

- GitHub: public repository created, local project linked, requirements committed and pushed.
- Supabase: account exists; project not yet created.
- Vercel: account exists; project setup is deferred until the application scaffold is ready to import.
- Local environment: Node.js and npm are available. Docker, Supabase CLI, Vercel CLI, and GitHub CLI are not currently on PATH.
- Secrets: none requested or recorded in this plan.
- Current implementation status: no application code, database migrations, or tests have been created.

## Open technical decisions

- Specify and review the safe database-trigger permission design for activity writes.
- Specify the minimal, server-only privilege needed for self-service account deletion.
- Choose a test database approach; Docker is unavailable locally, so a separate hosted test project may be needed after cost and access are confirmed.
- Choose a rate-limiting mechanism that fits the free-tier constraint; obtain approval before adding any paid provider.

## Progress tracking

The dated implementation record is maintained in [`PROGRESS.md`](./PROGRESS.md). Test outcomes and deployment verification will be recorded only after the checks are actually run.
