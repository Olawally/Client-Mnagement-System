# Project Progress

Last updated: 2026-12-12

## Current status

**Stage:** M0 — production-first intake  
**Implementation:** M3 notes, tags, and activity history implemented
**Git repository:** Initial requirements commit pushed to the public GitHub `main` branch
**Product decisions:** Core PRD assumptions confirmed; free-tier-only unless costs are approved

## Progress log

### 2026-12-14 — M1 foundation implemented

- Scaffolded the Next.js application and installed Supabase SSR packages.
- Added browser and server Supabase clients, auth callback, sign-in, sign-up, password reset, sign-out, and protected dashboard routing.
- Applied migration `20261214000001_m1_foundation.sql` to the `Client-Management System` Supabase project.
- Added the `clients` table and row-level security policies restricting access to the owning authenticated user.
- Added a local environment template and copied the local environment configuration into the repository.

### 2026-12-15 — M2 client core implemented

- Added client list, create, detail/edit, and permanent-delete pages.
- Added validated server actions for create, update, and delete.
- Added per-user case-insensitive email uniqueness and automatic `updated_at` maintenance.
- Added duplicate name/company warnings with explicit override.
- Added four focused validation tests.
- Confirmed lint, TypeScript, tests, and production build pass.

### 2026-12-15 — M3 context implemented

- Added owned client notes with create, edit, and delete actions.
- Added reusable per-user tags with assignment and removal.
- Added append-only client activity with database triggers.
- Added RLS policies for notes, tags, assignments, and activity.
- Added trigger ownership checks and removed direct activity write privileges.
- Applied migration `20261215000002_m3_context.sql` to the production Supabase project.
- Confirmed migration history, lint, tests, and production build pass.

### 2026-12-12 — Core product assumptions confirmed

- Confirmed the PRD defaults: name is the only required client field; client deletion is permanent with dependent data; same-email duplicates are blocked and name/company matches warn; email/password sign-in and the stated dashboard metrics are in scope.
- Confirmed fixed client statuses: Lead, Active, and Inactive, with Lead as the default.
- Confirmed email confirmation is required before production access.
- Social sign-in, archive/delete alternatives, and self-service account deletion remain out of the first version.
- Confirmed free tiers only unless a cost is explicitly approved.
- Confirmed the Supabase and Vercel accounts exist. The owner created the `Client Management System` Supabase project. No credentials have been requested or collected.

### 2026-12-12 — Project plan created

- Added `docs/PROJECT_PLAN.md` with the confirmed MVP scope, acceptance criteria, milestones, risks, environment status, and remaining technical decisions.
- Supabase project creation remains a user-controlled dashboard step. Vercel project setup is deferred until the app scaffold is ready to import.

### 2026-12-12 — M0 intake started

- Re-inspected the local project repository: it is clean and contains only the requirement documents, this progress log, and `.gitignore`.
- Confirmed the repository is linked to the supplied GitHub remote; no application code or migrations exist yet.
- Began collecting the remaining product decisions and production setup status. No secrets or credentials requested.

### 2026-12-12 — Initial requirements commit pushed

- Initialized a Git repository in the project folder.
- Added a `.gitignore` for local environment files, dependencies, build output, and deployment tooling.
- Added the provided GitHub repository as `origin`; it is public and was confirmed empty.
- Committed the requirement documents, progress log, and `.gitignore` as `02c63bd`.
- Pushed the initial commit to the GitHub `main` branch.
- The local `master` branch tracks `origin/main`.

### 2026-12-12 — Requirements documents added

- Added the provided BRD, PRD, and SRD draft documents to `docs/requirements/`.
- Verified each copied document against its source using SHA-256 checksums.
- Reviewed the documents as the current requirements baseline for Project 2.
- Confirmed the documented scope is a single-user CRM: each account can access only its own client data; team workspaces and shared clients are out of scope.
- No application code, database migrations, tests, or deployment configuration have been created or verified.

## Open items before implementation

- Configure local Supabase values without sharing credentials in chat.
- Resolve the activity-trigger permissions design before building the database security model.
- Docker is not installed despite the earlier preference. Verify Docker Desktop or choose a separate hosted test database before integration testing.
- Complete the remaining required documentation as work progresses.

## Next milestone

**M0 — Intake and setup:** confirm requirement decisions and account/setup status, create the project plan, and complete production-first intake before implementation.
