---
# 🗺️ Technical Implementation Plan: Enhancements Rollout

## 1. Executive Summary & Strategy
This plan covers three approved repo enhancements for `nirmal-git01/sample-app-web`.

- **COSPACE-235:** Remove committed `.env` and replace with `.env.example` + documentation.
- **COSPACE-240:** Enable Dependabot for npm deps and GitHub Actions.
- **COSPACE-244:** Separate Prettier auto-format (`--write`) from CI-safe formatting check (`--check`).

Strategy:
- Deliver in small, reversible steps.
- Keep developer workflows intact (local `.env` supported, but not committed).
- Start Dependabot conservatively (weekly cadence, grouping) to avoid PR noise.

## 2. Phased Rollout & Sprint Sequencing

### Phase 1 / Sprint 1 (Foundation & Repo Hygiene)
**Jira:** COSPACE-235, COSPACE-244

#### COSPACE-235 — `.env` hygiene
Technical steps:
1. Remove tracked `.env`:
   - `git rm --cached .env`
2. Update `.gitignore` to ignore `.env` (and optionally `.env.local`, `.env.*.local`).
3. Add `.env.example` containing only non-secret defaults (current repo has `SKIP_PREFLIGHT_CHECK=true`).
4. Update `README.md` setup instructions:
   - Copy `.env.example` → `.env`
   - Never commit `.env`
   - List any environment variables required for optional workflows (e2e/visual testing uses `SAUCE_USERNAME`/`SAUCE_ACCESS_KEY` as *system env*; do not add real values).

Validation:
- Fresh clone builds and tests without `.env` in repo.

Rollback:
- Revert commit restoring `.env` (not recommended), or keep `.env.example` only.

#### COSPACE-244 — CI-safe formatting check
Current state:
- `package.json` has `test.lint` = `prettier --write ...` (mutating).
- CI workflow (`.github/workflows/sample-app-web.yml`) does not run formatting checks.

Target state:
- Developers use `npm run format` to auto-format.
- CI uses `npm run format:check` (or `npm run lint`) to fail on formatting diffs without writing.

Technical steps:
1. Update `package.json` scripts:
   - Add `format` = `prettier --write "src/**/*.{js,jsx,ts,tsx,json,css,scss,md}"`
   - Add `format:check` = `prettier --check "src/**/*.{js,jsx,ts,tsx,json,css,scss,md}"`
   - Optionally keep `test.lint` for backward compatibility but make it non-mutating.
2. Update CI workflow `sample-app-web.yml`:
   - After `npm ci`, add step: `npm run format:check`
   - Ensure CI does not run `--write`.
3. Documentation: mention `format` vs `format:check` in README/CONTRIBUTING.

Validation:
- CI fails if a file is intentionally misformatted.

Rollback:
- Remove the CI step; keep scripts for local use.

### Phase 2 / Sprint 2 (Automation & Security)
**Jira:** COSPACE-240

#### COSPACE-240 — Dependabot configuration
Technical steps:
1. Add `.github/dependabot.yml` with two update configs:
   - `package-ecosystem: "npm"`, `directory: "/"`, schedule weekly
   - `package-ecosystem: "github-actions"`, `directory: "/.github/workflows"`, schedule weekly
2. Reduce PR noise:
   - set `open-pull-requests-limit: 10`
   - enable grouping for minor/patch updates where supported
   - labels: `dependencies`, `dependabot`
3. Repo setting dependency:
   - GitHub repo currently shows **Dependabot security updates = disabled**.
   - Enable in **Settings → Security & analysis → Dependabot security updates** (may require org policy change).

Validation:
- After merge, confirm Dependabot appears under Security/Insights and begins opening update PRs on schedule.

Rollback:
- Remove/adjust `dependabot.yml` if PR volume is too high; reduce cadence or tighten grouping.

## 3. Technical Dependencies & Risk Management

### Dependencies
- No runtime dependencies required; these are config + tooling changes.
- Dependabot PR creation depends on repo/org settings.

### Risks & Mitigations
- **Risk:** Developers relied on committed `.env`.
  - **Mitigation:** Provide `.env.example` and clear README steps.
- **Risk:** Formatting check fails due to existing formatting drift.
  - **Mitigation:** Run `npm run format` once in a separate commit or tighten globs to only `src/` initially.
- **Risk:** Dependabot PR noise.
  - **Mitigation:** Weekly schedule + grouping + PR limit.

### Testing Strategy
- Run `npm run test.coverage` as-is.
- Add `npm run format:check` to CI.
- Monitor Dependabot PR CI health after enablement.
---
