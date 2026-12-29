# Changelog

All notable project changes are documented here.

This project is currently in its MVP stage. Entries describe capabilities present in the repository; planned work is listed separately and is not represented as shipped functionality.

## [0.1.0] - MVP baseline

### Added

- Career discovery workspace with four curated technical tracks:
  - Java Backend
  - Android with Kotlin
  - Python Data
  - React Frontend
- Skill self-assessment to help learners identify areas to improve.
- Project Lab with project briefs, technology stacks, milestones, and progress evidence links.
- Configurable 4-, 8-, and 12-week learning roadmap options.
- Curated learning resources organized around each track.
- Portfolio summary generation with Markdown export.
- Student registration and login pages.
- Role-based student and admin access.
- Admin dashboard for managing track content, skills, learning resources, projects, and roadmap settings.
- Node.js HTTP API for authentication and catalog operations.
- Health endpoint for backend service checks.
- Browser-based persistence for student workspace progress and theme preferences.
- Render Blueprint configuration for backend deployment.
- Vercel deployment instructions for the Next.js frontend.

### Technology

- Next.js 16, React 19, TypeScript 5, and Tailwind CSS 4.
- Node.js 22 backend.

### Notes

- This is an MVP baseline, not a claim of production readiness.
- Career recommendations are based on curated data and self-assessments; AI-generated recommendations are not included in this version.
- Workspace progress is stored in browser storage.
- Production deployments must set a strong `AUTH_SECRET` and a private `ADMIN_INVITE_CODE`.

## Planned

The following are potential future improvements and are not included in the MVP release:

- Automated frontend and backend test coverage.
- Database-backed student accounts and progress.
- Expanded analytics and progress reporting.
- Further production security hardening.
- Optional AI-assisted career guidance.
