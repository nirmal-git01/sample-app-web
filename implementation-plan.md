---
# 🗺️ Technical Implementation Plan: Enhancements Rollout

> Repo: `nirmal-git01/sample-app-web`
> Scope: COSPACE-270, COSPACE-274, COSPACE-279 (plus subtasks listed below)
> Date: 2026-12-28

---

## 1. Executive Summary & Strategy
This plan delivers three approved enhancement tracks with minimal product behavior change, faster CI feedback, and improved test diagnostics:

- **COSPACE-270 (Env hygiene):** Stop committing `.env`, provide a safe `.env.example`, and update onboarding docs.
- **COSPACE-274 (CI optimization):** Remove duplicate builds, enable npm caching, add concurrency cancellation, and make job conditions explicit.
- **COSPACE-279 (Test reliability):** Add Jest coverage thresholds and improve e2e failure diagnostics (note: this repo’s e2e is WebdriverIO + Sauce Labs, not Playwright).

**Guiding principles**
- Keep changes small and reviewable; prefer one change-type per PR where possible.
- Start with non-breaking, low-risk hygiene improvements (env + CI perf) before tightening quality gates (coverage thresholds).
- Guard external-service steps (Sauce Labs) when secrets are unavailable (fork PRs) to avoid noisy CI failures.

---

## 2. Phased Rollout & Sprint Sequencing

### Phase 1 / Sprint 1 (Foundation & Repo Hygiene)
**Jira:** COSPACE-270, COSPACE-271, COSPACE-272, COSPACE-273

**Technical steps**
1. **Remove committed `.env` (COSPACE-271)**
   - Delete tracked `.env` from the repo.
   - Assess whether history rewrite is necessary.
     - Current `.env` contains only `SKIP_PREFLIGHT_CHECK=true`.
     - If no evidence of secrets in history, do *forward-only* removal to avoid force-push disruption.
     - If secrets ever existed, prepare a separate remediation playbook (git-filter-repo + secret rotation).

2. **Ignore `.env` going forward (COSPACE-272)**
   - Update `.gitignore` to include `.env`.
   - (Optional) add `.env.local` / `.env.*` patterns if the team uses them, while allowing `.env.example`.

3. **Add `.env.example` (COSPACE-272)**
   - Add a placeholder-only template file.
   - Follow Vite conventions: only `VITE_*` variables should be client-exposed.
   - If no env vars are required for basic local dev, explicitly document that.

4. **Doc updates + env usage audit (COSPACE-273)**
   - Update README “Setup” section: copy `.env.example` → `.env`.
   - Search for `process.env` usage and ensure it is aligned with Vite patterns (`import.meta.env.VITE_*`).

**Exit criteria**
- Repo no longer tracks `.env`.
- `.env` is ignored and `.env.example` exists.
- `npm run start`, `npm run build`, `npm run test.coverage` succeed with only `.env.example` committed.

---

### Phase 2 / Sprint 2 (CI Performance & Signal)
**Jira:** COSPACE-274, COSPACE-275, COSPACE-276, COSPACE-277, COSPACE-278

**Current workflow findings**
- `.github/workflows/sample-app-web.yml` runs **build twice** (`CI=false npm run build` and later `npm run build`).
- Storybook visual tests run only on non-main (`if: !env.IS_MAIN`).
- e2e (Sauce) runs on main by default and will fail on forks due to missing secrets unless guarded.

**Technical steps**
1. **Remove redundant build (COSPACE-275)**
   - Keep a single build step.
   - Ensure preview/e2e uses the already-built output.

2. **Enable npm caching (COSPACE-276)**
   - Use `actions/setup-node` with `cache: 'npm'`.
   - Keep `npm ci` for reproducibility.

3. **Add concurrency (COSPACE-277)**
   - Add workflow-level concurrency to cancel superseded runs for the same ref/PR.

4. **Clarify job conditions (COSPACE-278)**
   - Adopt a clear policy:
     - PRs: run unit + storybook visual tests.
     - main: run unit + build; e2e via schedule or manual dispatch.
   - Guard Sauce steps on secret presence.

**Exit criteria**
- Workflow performs only one build.
- CI time reduced (or not increased) with caching.
- Fork PRs do not fail due to missing Sauce secrets.

---

### Phase 3 / Sprint 3 (Testing Gates & Diagnostics)
**Jira:** COSPACE-279, COSPACE-280, COSPACE-281, COSPACE-282

> Note: Jira subtasks mention Playwright, but this repo’s `test/e2e` is WebdriverIO 9 + Sauce Labs. Implementation should focus on WebdriverIO artifacts + retries.

**Technical steps**
1. **Jest coverage thresholds (COSPACE-280)**
   - Add `coverageThreshold` with a baseline-first approach.
   - Scope `collectCoverageFrom` to exclude stories/mocks/generated files.
   - Enforce in CI via existing `npm run test.coverage`.

2. **Improve e2e diagnostics (COSPACE-281, COSPACE-282)**
   - Configure WebdriverIO reporting to generate CI-friendly artifacts:
     - JUnit XML and/or JSON reports
     - screenshots on failure (if not already)
     - logs attached as artifacts
   - Update GitHub Actions to upload artifacts using `actions/upload-artifact` (on failure and/or always for reports).

3. **Define main/nightly strategy (COSPACE-282)**
   - Add `workflow_dispatch` and/or nightly `schedule` triggers for Sauce e2e.
   - Keep PR checks guarded so they don’t require secrets for forks.

**Exit criteria**
- Coverage regressions fail CI.
- e2e failures produce downloadable artifacts.
- main branch has a defined e2e execution strategy.

---

## 3. Technical Dependencies & Risk Management

### Dependencies
- GitHub Actions versions: consider pinning to stable majors (`actions/checkout@v4`, `actions/setup-node@v4`).
- Sauce Labs credentials required for cloud e2e execution.

### Risks & mitigations
- **Risk: breaking contributors’ local setup** by removing `.env`.
  - Mitigation: `.env.example` + clear README steps.
- **Risk: CI becomes flaky/noisy** due to external-service failures.
  - Mitigation: schedule e2e runs; guard on secret presence; keep PR checks focused on deterministic jobs.
- **Risk: coverage thresholds block merges unexpectedly**.
  - Mitigation: introduce conservative baseline thresholds first; raise incrementally.

### Testing strategy
- Validate locally: `npm ci`, `npm run build`, `npm run test.coverage`.
- Validate CI: PR workflow pass; artifact upload on induced failure; concurrency cancellation works by pushing multiple commits to a PR.
