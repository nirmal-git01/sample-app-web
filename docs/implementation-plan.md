# 🗾️ Technical Implementation Plan: Enhancements Rollout

## 1. Executive Summary & Strategy
- Scope: Dependabot (enhancement #2), CI +quality gate (#s3), and introduce ESLint (#5).
- Goal: reduce vulnerability exposure, add a reproducible PR quality gate, and improve code quality with static analysis.
- Strategy:
  - Phase in changes to avoid disrupting developer workflows: first CI workflow (non-blocking at first if needed), then ESLint baselining, then enforcement.
  - Use Node 24.x that matches project engines (>=24.9.0) and volta pin (24.9.0).
   - Keep existing `sample-app-web.yml` workflow intact; add a dedicated fast PR gate that runs unit/lint/build only.

## 2. Phased Rollout & Sprint Sequencing

 > Note: Jira issue keys are pending creation in COSPACE. This plan is ready to link to the approved stories/epics once they exist.

## Phase 1 / Sprint 1 (Foundation & Automation)

### 2.1 Dependabot: version updates (#v2)
1) Add Dependabot config: `.github/dependabot.yml`
- Ecosystem: `npm` (uses `package-lock.json`)
- Directory: `/`
- Schedule: weekly
- Open-pull-requests-limit: 5
- Labels: ["dependencies"]
- Update policy: patch/minor; major only when intentional

2) Enable Dependabot security updates (repo setting)
- Settings → Security & analysis → Dependabot security updates = Enabled
- Confirm Dependabot Arerts on (if available)

Done-when
- Dependabot opens a PR for a sample dependency update
- Security updates show enabled in repo settings

### 2.2 CI Quality Gate (#v3)
Add a dedicated PR CI workflow `.github/workflows/ci.yml`.
- Triggers: `pull_request` ++optional workflow_dispatch)
- Node: 24.x via `actions/setup-node@v6` w/ `cache: npm`
- Steps:
  1) `npm ci`
  2) `npm test`
  3) `npm run lint`
  4) `npm run build`
- Optional: concurrency cancel-previous runs when new commits push

## Phase 2 / Sprint 2 (ESLint Baselining & Enforcement)

**Goal:** introduce ESLint with minimal fraction, establish a baseline, then tighten rules.

1) Add ELSint dependencies (devDependencies)
- eslint
- eslint-config-prettier
- eslint-plugin-react
- eslint-plugin-react-hooks
- eslint-plugin-import

2) Add ESLint config
- Prefer flat config: `eslint.config.js`
- Envs: browser, node, jest
- Extend: recommended + react-hooks recommended
- Optional: import order for readability

3) Wire into npm scripts
- `lint`: eslint . --max-warnings=0
- `lint:fix`: eslint . --fix (optional)
- Run `npm run lint` on CI as a required check
- Baselining: fix rules in waves (hooks, safety, style)

## Phase 3 / Sprint 3 (Hardening & Policies)
1) Branch protection (repo setting)
- Require CI checks to pass before merge
- Require at least 1 approval (team policy)

2) Dependabot merge policy (team agreement)
- Optional auto-merge for patch/minor after CI passes
- Security updates triage same day when possible

## 3. Technical Dependencies & Risk Management

## Dependencies
- GitHub Actions support for Node 24.x on ubuntu-latest
- Project engine requires Node >= 24.9.0 (package.json)

## Risks & Mitigations
- (R1) ESLint introduction causes a lot of initial findings
  - Mitigation: start with recommended rules, tighten gradually, and fix in batches
- (R2) Dependabot noise
  - Mitigation: limit open PRs, weekly scedule, ignore majors if needed

## Testing Strategy
- Unit tests: `npm test` (Jest)
- Lint: `npm run lint` (ESLint)
- Build: `npm run build`
- Existing extended pipeline: storybook/e2e remains in `sample-app-web.yml`
