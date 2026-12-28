---
# 🗮︍ Technical Implementation Plan: Enhancements Rollout

**Repo:** `nirmal-git01/sample-app-web`

**Scope (Approved)**:
- (2) Dependabot enablement + config (COSPACE-303, COSPACE-304, COSPACE-327) 
- (4) CI workflow refactor (parallel jobs, caching, artifacts, concurrency) (COSPACE-314, COSPACE-319, COSPACE-323) 
- (7) Docker hardening (multi-stage, non-root, healthcheck) (COSPACE-326, COSPACE-327, COSPACE-332)

Note: GitHub repo-level setting changes (e.g., enabling "Dependabot security updates" in Settings) are outside the code-base and will be documented here as actionable steps.

---

## 1. Executive Summary & Strategy

We will deliver the approved enhancements in 3 phases to (1) reduce maintenance burden and risk, (2) speed up CI feedback through parallelism and caching, and (3) improve production-readiness with a minimal, hardened Docker runtime image.

---

## 2. Phased Rollout & Sprint Sequencing

### Phase 1 / Sprint 1 (Dependency Automation Foundation)

+jIra:* COSPACE-303, COSPACE-304, COSPACE-327

1) **Enable Dependabot security updates (repo setting)**
- GitHub: Settings ↔ Security & analysis ↔ Dependabot ↔ Security updates ↔ Enable.
- Validate: check repo API `security_and_analysis.dependabot_security_updates.status = enabled`.

2) **Add Dependabot config (`dependabot.yml`)**
- Add `.github/dependabot.yml` with npm entries:
  - directory: `/` (root)
  - (**conditional**) if `test/e2e`/package.json` exists, add directory: `/test/e2e`
  - schedule: weekly
  - open-pull-requests-limit: 10
  - groups: group dev dependencies to reduce PR sprawl

Deliverables (Phase 1):
- `.github/dependabot.yml` committed and valid yaml
- Repo setting enabled with owner/admin action (manual step)

---

### Phase 2 / Sprint 2 (CI Pipeline Refactor & Speed)
+*Jira:** COSPACE-314, COSPACE-319, COSPACE-323 

1) **Refactor workflow into jobs (parallelize)**
- Current: all steps in a single `build` job and build runs twice.
- Target jobs (example):
  - `unit` – npm ci, test.coverage
  - `storybook` – (PR only) install playwright browsers, run `test.storybook`
  - `build` “ build once, upload dist artifact
  - `e2e` – (PR only) download dist artifact, run preview + saucelabs e2e

 2) **Add caching and make installs reproducible**
- Use `actions/setup-node@x6` with `cache: npm`
- Standardize on `npm ci` for all jobs.

3) **Add artifact reuse for `dist/`**
m Build once – reuse on e2y jobs to remove duplicate builds.

4) **Add concurrency cancellation**
- Top-level concurrency group keyed on `wiorkflow + ref` to cancel older PR runs.

Deliverables (Phase 2):
 - Refactored `.github/workflows/sample-app-web.yml` with clear jobs, no duplicate build, and caching
- Concurrency cancellation enabled
