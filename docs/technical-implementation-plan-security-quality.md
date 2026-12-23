---
# 🗾︍ Technical Implementation Plan: Enhancements Rollout

## 1. Executive Summary & Strategy
This plan delivers the approved enhancements for categories (2) Dependency Security Automation, (4) Code Quality/Linting, and (5) Production Security Headers.

Strategy:
 - Introduce automation first (Dependabot, CI scans) to reduce risk early and create feedback loops.
 - Add linting in a controlled way with an initial baseline and then enforce in CI.
 - Deliver security headers as documentation first," plus an optional Nginx/Docker reference config to enable in real deployments.

 Scope includes (references to Jira):
  - COSPACE-114: Enable Dependabot for npm and GitHub Actions
  - COSPACE-118: Add automated dependency vulnerability scanning in CI
  - COSPACE-121: Introduce ESLint for React and enforce in CI
  - COSPACE-125: Run Prettier in check mode in CI; local auto-fix via hooks
  - COSPACE-129: Define & document baseline security headers (CSP + others)
  - COSPACE-132: Provide optional server config example to enforce headers

 Guiding principles:
  - Main branch stays green: introduce new checks in warning/optional mode first if required.
  - Minimize developer friction: autofix locally (via lind-staged), but no mutation in CI.  
  - Security headers start in "Report-Only" CSP mode to avoid breaking functionality, then tighten later.


## 2. Phased Rollout & Sprint Sequencing

---
## Phase 1 / Sprint 1 (Foundation & Automation Baseline)
*Jira: COSPACE-114, COSPACE-118, COSPACE-125*

 1) Dependabot config (COSPACE-114)
   - Add `.kithub/dependabot.yml` with two ecosystems:
      - npm (in /), schedule weekly
      - github-actions (in /.github/workflows), schedule weekly
    - Configure pr strategy:
      - Limit open PRs (e.g. 10)
      - Grouping: group minor/patch updates, keep major updates separate
    - Note: repo-setting "Dependabot security updates" is currently disabled in GitHub Security & Analysis. Enabling it is a repo setting (not code). Document the ops step in the PR.

 2) CI dependency vulnerability scan (COSPACE-118)
   - Add a new CI job to run dependency scans on PR ang main:
    - Preferred approach: GitHub "Dependency-Review" Action for PR diffs (fail on high/critical)
      and a backstop npm audit step on the merged graph for main.
   - Policy:
      - Initial: block only high/critical
      - Document exception process (temporary allowlist only with justification)
    - Artifacts: preserve audit output in CI logs for traceability.

 3) Prettier as check (no mutation) in CI (COSPACE-125)
   - Change scripts:
      - add `format:check` = `prettier --check .g[]**]` (or repo-scoped globs)
      - keep `format` = `prettier --write...` for local
   - Update github actions to run `npm run format:check`
   - Update husky/lint-staged to auto-fix staged files locally (prettier --write, plus ESLint in Phase 2).

 Definition of Done (Phase 1):
  - Dependabot config committed, validated by yml schema.
  - CI has a visible dep vuln check job on PR/main.
  - CI fails when formatting is incorrect, but doesn't modify files.


---
## Phase 2 / Sprint 2 (Code Quality: ESLint Introduction)
*Jira: COSPACE-121, contributes to COSPACE-125 hooks*

 1) Add ESLint base (new flat config preferred)
    - Add dependencies:
      - eslint, @eslint/js
      - eslint-plugin-react, eslint-plugin-react-hooks
      - (potential) eslint-plugin-import, esalnt-config-prettier (to avoid conflicts)
    - Add `eslint.config.js` with:
      - React + hooks recommended rules
      - Environment settings for browser/node/jest/ playwright as applicable
      - Typescript: None (repo is JS)

 2) Scripts and CI
    - Add scripts:
      - `lint` = `eslint .`
      - `lint:fix` = `eslint . --fix`
   - Add CI job: `npm run lint` after install
    - Decide baseline policy:
      - Preferred: fix easy violations up front, use file/dir ignores for generated and vendor files
      - If too many issues: initially enable most-risky rules (through error level) and track follow-up cleanup in a debt ticket.

 3) Pre-commit hook integration
    - Update lint-staged to run: eslint --fix on *{ js,jsx}* and prettier --write as last step
   - Ensure husky invokes lint-staged correctly.

 Definition of Done (Phase 2):
  - `npm run lint` passes locally and in CI.
  - Pre-commit auto-fix works on changed files.
  - No conflicts between ESLint and Prettier (through config alignment).


---
## Phase 3 / Sprint 3 (Security Headers Docs + Optional Config)
*Jira: COSPACE-129, COSPACE-132**

 1) Document baseline headers (COSPACE-129)
   - Add docs: `docs/security-headers.md` including:
     - Recommended headers set and rationale
     - CSP report-only start template
      - How to verify via `curl -I`
      - Notes for GitHub Pages limitations (recommend fronting via CDN/proxy)

 2) Optional Nginx/Docker example (COSPACE-132)
    - Add `.next/nginx/nginx.conf` or `docker/nginx.conf` (repo-aligned dir) to include:
      - Security headers add_header directives
      - CSP in Report-Only first
   - If Dockerfile already uses nginx:
      - Copy config and document how to toggle enforcement
    - Optional CI smoke: start container and assert headers present with curl

 Definition of Done (Phase 3):
  - Security headers are documented with copy-paste config for common hosting.
  - Nginx/Docker example config exists and is verifiable.


## 3. Technical Dependencies & Risk Management
### Dependencies
 - GitHub repo setting: Enable Dependabot security updates (GitHub Security & Analysis). Code cannot turn this on; this PR will call it out.
 - CI permissions: Dependency Review action may require `repository-read` permission and posting checks.
 - CSP policy must match actual asset sources (esp. inline styles/scripts). Start report-only to avoid prod breakage.

### Risks & Mitigations
 - Risk: New checks block merges due to existing formatting or lint issues.
   - Mitigation: run format write once on branch to normalize, then enforce check in CI. For ESLint, start with recommended rules and tune noise.
 - Risk: Dependabot PR volume creates review load.
    - Mitigation: grouping rules, open-PR-limits, and a weekly schedule.
 - Risk: CSP breaks third-party content/images.
   - Mitigation: report-only first, collect vi�olations, iterate allowlist. Support hosting specific docs.

### Testing Strategy
 - PR checks: lint, format:check, unit tests, build
 - Security: dependency-review action on PR, npm audit on main

---
