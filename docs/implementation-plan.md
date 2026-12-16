---
# 🗺️ Technical Implementation Plan: Enhancements Rollout

## 1. Executive Summary & Strategy
This plan covers the approved COSPACE enhancements for `sample-app-web`:
- COSPACE-60: env hygiene (`.env` decommit, `.env.example`, ignore local env)
- COSPACE-65: Dependabot automation (npm + GitHub Actions)
- COSPACE-68: PR CI quality gate (npm ci, test, build, format check, caching)
- COSPACE-71: Separate format (write) vs format:check (no CI auto-write)
- COSPACE-74: Recommended production security headers (CSP/HSTS/nosniff/referrer-policy)

Strategy:
1) Do low-risk foundation first (env + scripts + CI wiring)
2) Add automation (Dependabot)
3) Provide hosting-aware security header baseline (document + implement where possible)

## 2. Phased Rollout & Sprint Sequencing

### Phase 1 / Sprint 1 (Foundation & Quality Gates)
**Jira:** COSPACE-60, COSPACE-71, COSPACE-68

#### COSPACE-60 — Env hygiene
- Remove tracked `.env` from repo.
- Add `.env` to `.gitignore`.
- Add `.env.example` with non-secret keys only.
- Update README: `cp .env.example .env`.

Validation:
- Fresh clone → `npm ci && npm run dev` works.

#### COSPACE-71 — Formatting scripts
- Add `format` script: `prettier --write ...`
- Add `format:check` script: `prettier --check ...`
- Ensure CI uses `format:check` only.
- Keep local pre-commit hooks (`lint-staged`) using `--write`.

Validation:
- `npm run format:check` fails with non-zero on unformatted code.

#### COSPACE-68 — PR CI quality gate
Current state: workflow runs on PRs but focuses on build/test/visual/e2e and may be heavy; formatting check is not enforced.

Implementation:
- Add a dedicated “PR Quality Gate” job (or workflow) that always runs:
  - `npm ci`
  - `npm test`
  - `npm run build`
  - `npm run format:check`
- Enable npm caching via `actions/setup-node` (`cache: npm`).
- Guard expensive steps (storybook visual + playwright/e2e) so they run only when secrets are available OR move them to an optional/manual workflow.

Validation:
- PR fails if tests fail, build fails, or formatting is incorrect.

### Phase 2 / Sprint 2 (Automation & Supply Chain Hardening)
**Jira:** COSPACE-65

#### COSPACE-65 — Dependabot
- Add `.github/dependabot.yml`:
  - ecosystem: `npm` (root)
  - ecosystem: `github-actions`
  - schedule: weekly
  - optional grouping and open-PR limits
- Document that “Dependabot security updates” is a GitHub repo setting toggle.

Validation:
- Dependabot opens version update PRs per schedule.

### Phase 3 / Sprint 3 (Security Headers: Design + Delivery)
**Jira:** COSPACE-74

#### COSPACE-74 — Production security headers baseline
1) Confirm hosting target(s):
- GitHub Pages (static; limited header control)
- Container/Nginx (full header control)
- Vercel/Netlify (config-file controlled)

2) Define baseline headers (document first):
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Content-Security-Policy`: start relaxed for a Vite SPA, then tighten iteratively
  - prefer `frame-ancestors 'none'` instead of `X-Frame-Options`
- `Strict-Transport-Security` only when HTTPS is guaranteed at the edge

3) Implement by hosting type:
- GitHub Pages: document limitations + recommend CDN/proxy (e.g., Cloudflare) if strict headers required.
- Nginx/container: provide an example `nginx.conf` snippet with headers.
- Vercel/Netlify: provide optional `vercel.json` / `netlify.toml` headers configuration.

Validation:
- `curl -I <url>` shows headers on supported hosting.
- CSP does not break core app flows.

## 3. Technical Dependencies & Risk Management

### Dependencies
- Node: repo expects `>=24.9.0` (engines + Volta); CI should align.
- Secrets: visual/e2e steps depend on Sauce secrets; external PRs may not have secrets.
- Hosting: GitHub Pages cannot reliably enforce custom headers.

### Risks & Mitigations
- **Formatting gate breaks PRs:** run `npm run format` once and commit the result before enforcing check.
- **CI too slow:** split minimum gate from heavier visual/e2e; make heavy steps conditional/manual.
- **Overly strict CSP breaks app:** start relaxed; tighten with observed violations; document tuning steps.
---
