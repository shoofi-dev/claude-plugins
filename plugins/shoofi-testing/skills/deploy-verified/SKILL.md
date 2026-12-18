---
name: deploy-verified
description: Check whether a merged Shoofi change is actually live, meaning the exact merge commit is in what production runs, not just "merged". Covers every place a repo goes live: api.shoofi.app and admin.shoofi.app (DigitalOcean, deploy on merge), the customer/partner/courier phones (EAS update on the production branch, published by hand), the AI bridge droplet and its plugins, kopa and the website. Use when asked "is PR X live / deployed", "did the deploy go out", "deploy not verified", "what is merged but not live", "does eas update need to run", before saying a fix is in production, and before a step that depends on an earlier deploy ("deploy server before web", "backfill after deploy"). Read-only. It never deploys, publishes an OTA or triggers a build. Do NOT use to run an eas update or a deploy (that needs the user's explicit ask), or to test the feature itself (local-app-e2e, cover-changes).
---

# deploy-verified: is it live?

"Merged" is not "live". The server and admin deploy themselves on merge, but a build can fail
or be replaced. Phones get app code only when someone runs `eas update`. The bridge waits while a
ticket is running. This skill finds the commit each place actually runs and asks GitHub whether
the change is in it.

## Run it

```bash
S=${CLAUDE_PLUGIN_ROOT}/skills/deploy-verified/scripts/is-live.js
node $S                                        # every target: live commit + merged PRs not live yet
node $S shoofi-server#880 shoofi-app#212       # these PRs: LIVE / DEPLOYING / FAILED / NOT LIVE per target
node $S shoofi-app@f086048                     # a commit
node $S --json …                               # for a script or HQ
```

About 15 seconds. **Needs** (on this Mac): `gh`, `doctl` (read-scope token is enough), `eas`
logged in as the Shoofi Expo account, `mongosh` plus `shoofi-server/.env.production` (bridge rows only), and
the checkouts under `~/Documents/project/shoofi` (`SHOOFI_ROOT` to move it; eas reads the project id
there). The Bash tool may not have node/gh on PATH:
`export PATH="$HOME/.nvm/versions/node/v22.23.3/bin:/opt/homebrew/bin:$PATH"`. A missing tool
makes that row `UNKNOWN` with the reason. It never guesses.

## Where each repo goes live

| Repo | Target | How the live commit is read |
|---|---|---|
| shoofi-server | api.shoofi.app (DO app `shoofi-api`) | ACTIVE deployment's `cause_details.git_push.commit_sha` |
| shoofi-delivery-web | admin.shoofi.app (DO `shoofi-admin-web`) | same |
| shoofi-app / partner / shoofir | phones and tablets | newest `production` EAS update for **main's** `runtimeVersion` → `gitCommitHash` |
| shoofi-bridge | AI droplet | prod `shoofi.ai-bridges.version` (the bridge's heartbeat) |
| claude-plugins | plugins the bridge's agents load | `ai-bridges.plugins.versions` (the oldest of the three decides) |
| shoofi-kopa, shoofi-website | kopa.shoofi.app, shoofi.app | DO deployment, as the api |
| the three apps | their DO web builds (marked minor) | DO deployment; not what phones run |

"Contains" means GitHub's `compare <change>...<live>` is `identical` or `ahead`. Ancestry, not
equal SHAs, so a later deploy that includes the change counts.

## Reading the answer

- **LIVE**: the change is in what runs. For a new server route you can add proof: request it
  without auth. 401/403 means the route exists; 404 means an older build.
- **DEPLOYING**: a DO build that contains it is in progress (about 5 min). Check again; don't
  report it as live.
- **FAILED**: the DO deployment of a commit containing it ended in ERROR. The old build is still
  serving. Report it with the commit and time. That's for the server's code owner; don't retry
  deploys yourself.
- **NOT LIVE**:
  - *DO*: quick merges cancel or supersede each other, and the last one wins. If nothing is
    building, the push did not trigger a deploy: report it.
  - *EAS*: needs an `eas update` of main to the production branch. That is the user's call:
    say which merged PRs are waiting and stop. Before any OTA: a clean tree (the guard hook
    blocks a dirty one), and a runtime that matches the phones' binaries (an update reaches only
    binaries with the same `runtimeVersion`).
  - *Bridge*: it pulls main every 2 min, but not while a ticket runs, and it rolls back a commit
    whose tests fail. Several "behind" checks over 30 min mean a rollback: read the droplet's
    deploy log.
  - *Bridge plugins*: refreshed hourly and at restart.
- **Order rules** ("server before web"): run the PRs in the order they must go live, and go on
  only when the earlier one is LIVE.

## Limits

- An EAS update records the commit that was checked out, not the files. One published from a
  dirty folder can carry code that is in no commit. The `eas-dirty` guard hook blocks that now.
  Older updates can't be checked this way.
- LIVE for phones means *published*. Each phone picks it up at its next update check (the
  customer app checks on cold start and on resume after 30 min, `hooks/useOTAUpdates.ts`). For
  "has this customer got it": the customer app's OTA events in prod app-logs carry `update_id`.
  Compare it with the group's update ids (`eas update:view <group> --json`). Not checked for
  partner/courier.
- Store builds (a new binary in the stores) are not covered.

## After checking

When the user tracks the item somewhere (a memory pointer saying "deploy not verified", a PR
comment, an HQ task), update it with the verdict and the date. A NOT LIVE that blocks a later
step (backfill, partner OTA, "after deploy re-save …") is the answer to give first.
