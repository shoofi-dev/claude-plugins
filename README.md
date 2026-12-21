# Shoofi Claude Code plugins

A Claude Code **plugin marketplace** that distributes shared skills and
domain-owner subagents across the 5 Shoofi repos — so they work in **local**
sessions *and* **cloud** runs (scheduled routines, the Slack agent), without
copy-pasting into each repo.

## Plugins

| Plugin | Provides | What it does |
|--------|----------|--------------|
| `shoofi-testing` | `/shoofi-testing:cover-changes`, `/shoofi-testing:local-app-e2e`, `/shoofi-testing:pr-emulator-flows`, `/shoofi-testing:deploy-verified` | **cover-changes**: after finishing a feature/bug, generates the tests covering the changed flow across the repo(s) it touched; bootstraps each repo's test infra (best-fit runner) on first use. **local-app-e2e**: stands up the local stack (Mongo + server on :1111) and drives the customer/partner/driver app through its real UI on an iOS simulator with Maestro. **pr-emulator-flows**: writes the CI flows for one pull request — Maestro under `.maestro/ci/pr/` for the apps, Playwright under `tests/ci/pr/` for the admin web — that the Emulator workflow runs and the AI Tasks board's "Prepare tests" button asks for. **deploy-verified**: read-only check that a merged PR is really live: the commit api/admin (DigitalOcean), phones (EAS production), the AI bridge and its plugins run, compared on GitHub; with no arguments, every merged PR not live yet. |
| `shoofi-domains` | `menu-catalog`, `orders`, `payments`, `accountant`, `delivery`, `customers`, `store-growth`, `ad-packages` subagents | **Class A — code owners.** Domain "employees" — one per territory, **full-stack across all 5 repos** by default. Each loads the shared constitution + its human-reviewed context doc and ships work as PRs you review. Ships `docs-check`, a drift checker.|
| `shoofi-operators` | `marketing-manager`, `social-marketing`, `competitive-intel` subagents; `/shoofi-operators:guided-reel` | **Class B — operators ("department heads").** Own a *business function* rather than a slice of code: they feed on data and the outside world and ship decisions, alerts, briefs and drafts — **never product code**. Gate is **human approval**, not tests. |

### `shoofi-domains` — the domain-owner model

Each territory of the platform gets a **subagent** that owns it across every repo
it touches, paired with a **context document** (its human-reviewed ground truth).
The main agent delegates a feature/bug to whichever domain owns the area; that agent
loads the shared constitution, reads its context doc, respects the money/identity
guardrails, and works full-stack (one PR per repo it touches).

Every domain agent inherits **`context/_shared-guardrails.md`** — the platform
constitution (PR-only/never-merge, high-risk zones, multi-tenant scoping, full-stack
rules, legacy-hands-off, definition of done).

| Domain agent | Owns | Scope |
|--------------|------|-------|
| `menu-catalog` | products, categories, menu assembly, extras, availability/stock, catalog i18n | server-first |
| `orders` | order creation, status lifecycle, twin orders, tracking | full-stack |
| `payments` | **money IN** — card charges, tokenization, Apple/Google Pay, refunds | server + customer app |
| `accountant` | **money OUT** — settlement, commission, tax invoices, driver payouts, MASAV | server + admin web |
| `delivery` | driver assignment, area/coverage model, bookDelivery, shifts, location | full-stack |
| `customers` | phone+OTP auth, tokens/sessions, profiles, addresses, referrals | full-stack |
| `store-growth` | helping stores grow + Shoofi's messages to them: the partner inbox «رسائل شوفي» (later: growth suggestions) | server + partner + admin web |
| `ad-packages` | advertising packages sold to stores: catalog, banner slots per region, capacity, sales, production plan, the «חבילות» tab — planned, not built; on the CMO's team | server + admin web |

Each domain has `context/<domain>/CORE.md` (**always read** — scope, invariants, human
verdicts, recipes) and `reference.md` (depth, loaded on demand). See
`plugins/shoofi-domains/README.md` for the full model and the `docs-check` drift checker.

### `shoofi-operators` — the department-head model (Class B)

Where a Class A agent owns a slice of the **codebase**, a Class B operator owns a **business
function**. It feeds on data and the outside world, its brain is a mission + playbook rather
than a code map, and it ships **decisions, alerts, briefs and drafts — never product code**.
Its gate is a **human's approval**, not lint and tests. When an operator needs code written, it
writes the spec and hands it to the owning Class A agent.

| Operator | Owns |
|---|---|
| `marketing-manager` | **the lead of marketing** — the entry point for every marketing ask; knows every marketing agent, skill and admin screen and routes the work there (posts, guided reels, in-app campaigns, results) |
| `social-marketing` | Shoofi's own Facebook/Instagram content — drafts only, never publishes |
| `competitive-intel` | Haat + Tira Eat — the coverage gap ("who's open on them and closed on us"), price gaps, menu coverage, promos, ratings, and the competitor↔our-store matching everything else depends on |

Skill: **`/shoofi-operators:guided-reel`** — a lip-synced explainer reel (Arabic + Hebrew) in
which Shadi, the courier mascot, walks through a feature on real app screens.

Planned: `merchant-success`, `retention-crm`, `bizops-brief`, `support-cx`. See `plugins/shoofi-operators/README.md`.

## Layout

```
.claude-plugin/marketplace.json          # this marketplace
plugins/
  shoofi-testing/
    skills/cover-changes/                # test-generation skill
    skills/local-app-e2e/                # local stack + simulator + Maestro
    skills/deploy-verified/              # is a merge live? scripts/is-live.js (read-only)
      references/app-matrix.md           #   per-app: identity, first-run gates, dev-client
      references/local-stack.md          #   server, Mongo seeding, order/accept scripts
      references/maestro-cookbook.md     #   install, selectors, worked example
  shoofi-domains/
    agents/<domain>.md                   # 7 domain-owner subagents
    context/_shared-guardrails.md        # the constitution they all inherit
    context/<domain>/CORE.md             #   always read
    context/<domain>/reference.md        #   read on demand
    context/assert/<domain>.assert.json  #   machine-checkable claims
    scripts/docs-check.js                # drift checker (zero deps)
    hooks/                               # PreToolUse guard: eas from a dirty folder, installs
                                         #   through a node_modules link, server without
                                         #   E2E_SANDBOX, baseline raised, branch switched
    evals/                               # agent compliance tests (claude plugin eval):
                                         #   routing + doc facts; paid, run by hand (run.sh)
  shoofi-operators/
    agents/marketing-manager.md          # Class B lead: routes every marketing ask
    agents/social-marketing.md
    agents/competitive-intel.md          # Class B operator: mission, hard limits, hand-offs
    context/marketing-manager/CORE.md    #   the marketing map: fleet, routing, owner decisions
    skills/guided-reel/                  # Shadi explainer reels: SKILL.md, scripts/reel.py,
                                         #   assets/shadi poses, references, worked example
    context/competitive-intel/CORE.md    #   always read: competitor endpoints + field lists,
                                         #   the matching design, the mapping collection
```

## Setup — per developer, once

The committed `.claude/settings.json` in each repo declares the marketplace and marks the
plugins **enabled**:

```json
{
  "extraKnownMarketplaces": {
    "shoofi": { "source": { "source": "github", "repo": "shoofi-dev/claude-plugins" } }
  },
  "enabledPlugins": {
    "shoofi-testing@shoofi": true,
    "shoofi-domains@shoofi": true,
    "shoofi-operators@shoofi": true
  }
}
```

> **`enabled` is not `installed`.** That file does **not** install anything on your machine —
> it only says "when this plugin is present, turn it on". Each developer installs once:

```bash
claude plugin marketplace update shoofi       # refresh the marketplace cache first
claude plugin install shoofi-domains@shoofi   --scope project
claude plugin install shoofi-testing@shoofi   --scope project
claude plugin install shoofi-operators@shoofi --scope project
claude plugin list                            # all three should appear, enabled
```

**Restart Claude Code afterwards** — agents and skills are picked up at session start.

### Keeping up to date

Marketplace plugins are **copied into a local cache** (`~/.claude/plugins/cache`), not read
live from GitHub. So after we push changes here, local sessions need:

```bash
claude plugin marketplace update shoofi
claude plugin update shoofi-domains@shoofi
```

Cloud routines re-clone each run, so they pick up changes on their own.

### Verifying the agents are live

```bash
claude plugin list
```
then, in a fresh session, ask **"which subagents can you delegate to?"** — you should see seven
`shoofi-domains:…` entries. `/agents` is only a help stub in current versions and lists nothing.

If they still don't appear, the plugin is installed but not loaded — restart the session.

## Usage

After finishing a feature or bug fix, in any repo:

```
/shoofi-testing:cover-changes
```

or just tell the agent "cover my change with tests." It reads the diff, sets up
test infra if this is the repo's first run, writes the test slice for the changed
flow, runs it green, and reports coverage + gaps.

To exercise a change in the **real app** instead — local server, simulator, login,
screenshots:

```
/shoofi-testing:local-app-e2e
```

or just ask to "test this end to end on a simulator." It handles the boilerplate
(stack, `api.js` → localhost, identity, build/install, Maestro, login) so the
session only has to work out the fixture data its own feature needs — delegate
*that* to the `shoofi-domains` agents. Verified end to end on all three RN apps.

## Notes

- **Versioning**: `plugin.json` intentionally omits `version`, so every commit to
  this repo is picked up as the latest — cloud routines auto-update. Pin a
  `version` if you want manual, controlled rollouts.
- **Private marketplace + cloud**: a routine cloning a **private** marketplace repo
  needs credentials. Prefer a public repo, or ensure the routine has an SSH key in
  `ssh-agent` / a token with read access. A public repo is simplest.
- **Editing the skill**: change files under `plugins/shoofi-testing/skills/…` and
  push. Local sessions pick it up on refresh; cloud runs on next clone.

## CI

Every PR runs `.github/workflows/validate.yml`: `node scripts/ci-check.js` (every
JSON parses; every agent has `name` + `description`, unique per plugin; every
`context/….md` an agent or skill reads exists in its plugin; every marketplace
entry has its folder and `plugin.json`) and `claude plugin validate` on the
marketplace and each plugin, and `node plugins/shoofi-domains/hooks/guard.test.js`
(the guard hooks). Run the first and the last locally before pushing.

The agent compliance tests (`plugins/shoofi-domains/evals/`) are not in CI: each run is a paid
Claude session. Run `sh plugins/shoofi-domains/evals/run.sh` by hand after changing an agent's
description or prompt, or a doc fact a case relies on (see its README).
