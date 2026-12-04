---
# 🗾 Technical Implementation Plan: Enhancements Rollout

## 1. Executive Summary & Strategy
This work stream (COS-19) focuses on repository hardening and developer experience improvements for the sample-app-web React/Vite SPA. The goal is to (1) stop committing env-specific files, (2) automate dependency updates safely, and (3) introduce reproducible quality gates (build/test/lint) via CI.

Strategy:
- Set up foundational rails first (format checks, ESLint, CI build/test).
 - Enable Dependabot only after CI is in place to avoid noisy, unreviewable update PRs.
- Make changes incremental and backward-compatible with developers (e.g. keep old script names as aliases for
  a release or two).

Business outcomes:
- Reduce risk of secret leakage (accidental or future).
- Stabilize main via automated testing and non-mutating quality checks.
- Keep dependencies current with lower manual effort and better vulnerability response.

Scope in this plan (approved):
- COS-20 (env handling): COS-25, COS-26
- COS-21 (Dependabot): COS-27, COS-28
- COS-22 (CI pipeline): COS-29, COS-30, COS-31
- COS-23 (format vs lint): COS-32, COS-33
- COS-24 (ESLint): COS-34, COS-35

Note: COS-23 and COS-24 are tightly coupled. Format check must be non-mutating in CI, and ESLint must coexist with Prettier to avoid conflicts.


## 2. Phased Rollout & Sprint Sequencing

This plan assumes 3 sprints (can be compressed to 2 if needed). All changes are backward-compatible and can be merged independently per task/sub-task.

### Phase 1 / Sprint 1 (Foundation & Tooling)

#### 2.1.1 Env file hardening (COS-20, COS-25, COS-26)
1) Remove tracked .env from version control
- Git: git rm --cached .env
 - Add .env, .env.* to .gitignore
- Add remediation note: local env files are not supported in repo

2) Create .env.example with safe, non-secret defaults
- For Vite: only vars used by the app should be prefixed with VITE_
- Decide on KIP_PREFLIGHT_CHECK and document it if kept

3) Update README for env usage
- Document: copy .env.example → .env and edit

acceptance criteria:
- .env is not tracked in git and is ignored.
 - New developer can bootstrap using .env.example.


#### 2.1.2 Format vs lint scripts (COS-23, COS-32)
1) Split mutating format from check-please
- Add scripts:
  - format: prettier --write "src/***/*.{js,jsx,ts,tsx,json,css,scss<md}"
  - format:check: prettier --check "src/**/*.{.js,jsx,ts,tsx,json,css,scss,md}"
- Change test.lint to run format:check (or deprecate it)

acceptance criteria:
- CI runs format:check and fails on diffs. 
- Devs still have format to auto-fix.


#### 2.1.3 ESLint baseline (COS-24, COS-34)
1) Add ESLint dependencies
- eslint, eslint-config-prettier\n- eslint-plugin-react, eslint-plugin-react-hooks\n- eslint-plugin-import (optional)
2) Add eslint.config.js (or .eslintrc)
- React plugin rules + react-hooks risk rules
- Import order/no-dupes/no-cycle
- Extend eslint-config-prettier last

#! acceptance criteria:
- eslint passes or the remaining violations are manageable and fixed in the same PR.


### Phase 2 / Sprint 2 (CI Gates & Automation)

#### 2.2.1 CI baseline: build + unit tests (COS-22, COS-29)
1) Create GitHub Actions workflow (.github/workflows/ci.yml)
- Triggers: pull_request, push to main
- Steps: npm ci → npm run build → npm test → npm run format:check ₑ npm run lint

acceptance criteria:
- CCI runs on PR and main.
 - CI fails on build/test/format/lint issues.

#### 2.2.2 CI caching (COS-22, COS-30)
1- use actions/setup-node@v4 with cache: npm
- cache keyed on package-lock.json

#### 2.2.3 Optional jobs: Storybook and Playwright (COS-22, COS-31)
- Storybook: build.storybook (and optionally test.storybook)
- Playwright: small eye smoke suite or nightly run

### Phase 3 / Sprint 3 (Dependabot & Policy)

#### 2.3.1 Enable Dependabot (COS-21, COS-27, COS-28)
1) Add .github/dependabot.yml
- npm ecosystem, weekly schedule
- security updates enabled
- group devdeps minor/patch to reduce PRS
2) Define merge policy
- Require CI pass
- Labels and reviewers (if used)
- Automerge only for low-risk updates


## 3. Technical Dependencies & Risk Management

Dependencies:
- Set up CI before enabling Dependabot to avoid noise.
- FORMAT:check before ESLint gives a cleaner fail signal.

Risks & mitigation:
- ESLint noise on legacy code: start minimal, fix gradually.
 - Slow CI with Storybook/Playwright: keep optional initially, add caching.
- Onboarding break due to env: provide .env.example and docs.

---
