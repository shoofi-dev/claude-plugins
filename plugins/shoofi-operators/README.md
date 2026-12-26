# shoofi-operators — Class B: the department heads

`shoofi-domains` gives the platform **code owners**. This plugin gives it **operators**.

|  | Class A — `shoofi-domains` | Class B — `shoofi-operators` |
|---|---|---|
| Owns | a slice of the **codebase** | a **business function** |
| Feeds on | the repos | data + the outside world |
| Ships | pull requests | decisions, alerts, briefs, drafts — **never product code** |
| Brain | a code map (CORE + reference) | a mission + a playbook |
| Gate | lint + tests | **a human's approval** |

## The fleet

| Operator | Owns |
|---|---|
| `marketing-manager` | **Leads marketing — HQ's CMO.** Every morning (07:45) it summarises the day's marketing picture (`hq-marketing-days`): published, next, what worked, existing offers nothing promotes, three steps for the week. Every marketing ask enters here; it knows the fleet, the skills and the admin marketing hub, and routes the work — running a specialist's playbook itself, handing back to the session for agents only the session can call, and stopping at every human gate. |
| `packages-manager` | **The advertising packages sold to stores** — on the CMO's team. What can be sold now and when the next banner slot frees, production still to make or approve, late items, renewals, which stores to offer and why. **Never sells, charges, approves or publishes.** The system itself is `shoofi-domains:ad-packages` (planned, not built). |
| `creative-director` | Reviews every reel, banner and image before the owner sees it — measurable checks (stretched or repeated photos, text outside the safe zone) and a rubric (hook, food as hero, clarity, brand, CTA, craft, truth, variety). PASS or FIX with fixes. |
| `competitive-intel` | Haat + Tira Eat — the coverage gap, price gaps, menu coverage, promos, ratings, and competitor↔our-store matching |
| `social-marketing` | Shoofi's own Facebook/Instagram content — Arabic only, one account. Drafts posts, stories and ad copy against live platform data. **Never publishes.** |
| `cfo` | **The daily money picture.** Reads the nightly money audit (shoofi-server `services/hq/money-audit`, `hq-money-audits`) of the business day that closed, triages its findings (real leak / known pattern / noise), and writes the owner a short Hebrew money summary for the morning brief. Names the code owner (accountant, payments, orders, delivery) for a cause in the code; the HQ run hands it over. **Never computes its own totals, never moves money.** |
| `support-manager` | **Manages the human support team.** Every morning (07:55) it reads the team's day the server built at 07:50 (`hq-support-days`: each person's score, parts, numbers, focus areas, shift and flags, from respond.io chats and the admin audit log) and writes the owner a short Hebrew review per person, judged on the 7-day score, plus which manual work an agent could take over. Heads the **support** board. **Never computes its own scores, never edits shifts or staff.** |
| `growth-manager` | **Customer growth and win-back.** Finds the customers who ordered and stopped (slipping / lapsed regulars, churn-360), works out why (store closed or busy, a bad last order, an ended coupon, delivery, competitors, or just their rhythm), and writes a win-back plan per segment — message before offer, cost ceiling, holdout, success number. Proposes offers (personal coupons included); **never creates a coupon, never sends anything.** |
| `cto` | **The daily technical picture, in charge of the six code owners.** Reads the last day of the bridge's error digest (`hq-tech-digests`) and the PR queue (`ai-pr-snapshots`), triages faults by customers hit, and writes the owner a short Hebrew summary with one code owner per problem; the HQ run hands each to its owner. **Never writes code, never merges.** |

**Tickets.** The department heads (cto, cfo, marketing-manager, support-manager) each head a board of the agents'
own tickets in HQ (shoofi-server `services/hq/tickets.js`, `hq-tickets`, apart from the people's
Team Tasks). The Chief opens a ticket for a head, the head splits it for his team (code work starts
a run that opens PRs), a team's question goes to its head first and to the owner only on escalation.
Runs stay read-only; they end with an `hq-tickets` block the server applies. See each head's CORE.

**Every HQ run ends with `hq-result: ok | partial | failed — <why>`** (shoofi-server
`services/hq/run-outcome.js`). The prompt asks for it; without it an answer that reads like a
refusal or a missing agent counts as failed. Never claim ok for a job not done.

Planned: `merchant-success`, `bizops-brief`. (`retention-crm` became `growth-manager`, 2026-12-11.)

### Where an operator's output reaches the owner: HQ

The admin's **Office HQ** (one sidebar entry, tabs inside; master only; shoofi-server `docs/hq.md`) is the owner's single view:
a morning brief at the time they set, and **צריך אותך** ("Needs you") — everything waiting
for a human decision, read live from the queues that already exist (marketing and coupon
drafts, social posts, skills, compensations, competitor links, merge groups, alerts…). HQ
decides nothing itself: each item links to the screen where it is decided, and leaves the
list when its queue says it is done — or when the owner puts it away from HQ (ידוע: hidden
for a week; טופל: until it comes again; התעלם: for good). The list is one line per topic
("ירידה בהזמנות · 30") that opens to its items, so a queue with many similar items still
reads as one thing. Urgent items (money a customer is waiting for, stores
or areas without deliveries) reach the owner's phone at once, through the bridge's Slack.

So an operator's draft or proposal reaches the owner **by landing in its existing queue** —
not by a message. If you design a NEW queue that waits for a human, it needs a source in
shoofi-server `services/hq/inbox-sources.js` (its own "waiting" rule, a link, whether it is
urgent), or the owner will never see it. The brief itself is written by the server from data.

### Runs from the HQ office

The office (**משרד**, shoofi-server `services/hq/agents.js` + `agent-runs.js`) runs the
operators as read-only bridge sessions (an `ask` task with `task.hq`), three ways:
- **the Chief of Staff** — not an agent file but a prompt the server writes: the owner's only
  conversation partner, who hands work to you with the Agent tool and puts the answers
  together. This is the role planned as `bizops-brief`;
- **"run now"** from the office, with your default job (the `job` in the HQ roster);
- **a daily job** the owner switches on per operator (off by default).

What that asks of an operator: **your answer's first line is the headline** the office and
the morning brief show, so make it the finding in one sentence; then a few short bullets.
Stay read-only — the run cannot change code or data, and anything for a person goes to its
own queue. Bridge slots load this plugin (`shoofi-operators@shoofi`); a new operator joins
the office by being added to the HQ roster in the same change as its agent file.

### The weekly meeting, and your level

Once a week (HQ settings, default Sunday 09:00) the Chief runs the meeting and asks each
operator, through the Agent tool: **your week — what you did, what came of it (numbers
where you have them), what broke, and ONE proposal for next week, concrete, with its
expected impact.** Answer exactly that, briefly; the Chief turns it into the minutes. One
proposal, not a list: the owner approves or rejects each one, and an approved one becomes
the week's plan — it still goes through its own approval when it needs a person (a push, a
coupon).

Your **level** comes from the owner's judgement: 👍 on an answer +10, 👎 -20, a proposal
approved +5 / rejected -5, a failed run -5 (shoofi-server `services/hq/levels.js`). A clear
first-line headline, honest numbers and a proposal the owner can say yes to are what move
it. Levels unlock nothing for operators yet; the code owners' level is their auto-merge
trust.

Invoke namespaced: **`shoofi-operators:marketing-manager`**, **`shoofi-operators:competitive-intel`**,
**`shoofi-operators:social-marketing`**.

`competitive-intel` and `social-marketing` do not overlap: what *competitors* post is `competitive-intel`'s social phase; what
*we* post is `social-marketing`. Neither reaches into the other.

## Skills

| Skill | Makes |
|---|---|
| `/shoofi-operators:promo-reel` | A 10–12 s promo video (9:16, AR + HE) for a new store, new dish, deal or coupon, in one of six styles (תקריב, קצב, המספר, שולחן, באפליקציה, שאדי מציג) rotated so posts don't look alike. Free draft from the real photos first; dish clips (Kling from the real photo), voice and music after a yes for the credits. Engine: `skills/promo-reel/engine/` (Playwright renders each frame, ffmpeg encodes). The owner approves a style by uploading its example as a video template. |
| `/shoofi-operators:guided-reel` | A guided explainer reel: Shadi (the 3D courier mascot) explains a feature in Arabic and Hebrew, lip-synced, beside a phone showing real app screens with the key item zoomed out. Four human gates (script, voice, clip credits, final). Builder: `skills/guided-reel/scripts/reel.py` driven by a `reel.json`. |

## The Library — the managers learn, the owner approves

HQ's Library tab (`/admin/hq/library`) is where a manager proposes what to learn: skills, methods
and design sources from the internet that serve the learning goals the owner wrote. The marketing
manager is the first (CMO CORE §9). Searches run in a clean room (shoofi-server
`services/hq/library.js`, shoofi-bridge `src/library.js`) — web tools only, no database, no plugins,
$1 — and the risk on each card comes from a scan of the source, not from the agent. **Nothing is
installed as-is**: an approved find becomes a ticket on the manager's board, and the adoption lands
here as a PR with a `SOURCE.md` (link, pinned commit, license, what was taken).

## The marketing manager and delegation

A subagent cannot start another subagent, so `marketing-manager` "delegates" three ways:
it runs a specialist's playbook itself after loading that specialist's doc (social posts,
reels), it ends its turn with a `HAND-OFF →` block the session passes to an agent only the
session can call (a Class A owner, `competitive-intel`), or it stops at a gate for a person
(script approval, Artlist credits). It has **no `tools:` line on purpose**: it needs the Artlist
connector's tools, whose names depend on how the connector is installed.

## The house pattern — approval before trust

Nothing an operator produces is treated as true until a person says so. It is the same rule the
Slack bridge uses for skills: a skill is written, run, and shown to a human, and only their
"yes" puts it on the fast path; a rejected one is demoted instantly.

For `competitive-intel` that rule has teeth, and it is the single most important line in its
context doc:

> **Only a human-confirmed competitor↔store link may ever be used by a brief.**

A confidently wrong comparison — "we were closed and they were open" — is worse than no
comparison at all, because it gets repeated in a meeting and then acted on. So: propose
automatically, let a person confirm, and make the unconfirmed state visible in every output.

For `social-marketing` the same rule is sharper still, because the output is **public**:

> **It drafts. A human approves. Something that is not the operator talks to Meta.**

It never holds the Meta token — not to preview, not to test. And its voice is not a matter of
taste: it was measured from 3,166 real customer messages, so "that doesn't sound like us" is
answered with evidence rather than argument.

## Two constraints that shape everything here

- **The bridge's DB credential is read-only by design.** Anything that *writes* — the mapping
  collection, the propose/confirm/reject endpoints — belongs in `shoofi-server`. The bridge,
  and the operator, only ever read.
- **Operators do not ship product code.** When a task needs a route, a collection or a cron,
  the operator writes the spec and hands it to the owning `shoofi-domains` Class A agent.

## Layout

```
.claude-plugin/plugin.json
agents/marketing-manager.md              # the lead: routing, delegation, hard limits
agents/creative-director.md              # the reviewer: PASS / FIX before every human gate
context/creative-director/CORE.md        # the bar, the checks, the rubric, things learned
agents/competitive-intel.md              # mission, hard limits, hand-offs, definition of done
agents/social-marketing.md
context/marketing-manager/CORE.md        # ALWAYS read: owner decisions, the fleet, routing,
                                         #   the admin marketing hub + endpoints, results
context/growth-manager/CORE.md           # ALWAYS read: owner decisions, baseline, segments,
                                         #   what exists to act with, traps, the plan shape
context/growth-manager/PLAYBOOK.md       # the win-back ideas, the first plan, results log
context/competitive-intel/CORE.md        # ALWAYS read: competitor endpoints + field lists,
                                         #   the two asymmetries, the matching design,
                                         #   the mapping collection, open questions
context/social-marketing/CORE.md         # ALWAYS read: the measured voice spec and its
                                         #   evidence, the account model, the approval
                                         #   chain, the coupon rule, what exists today
skills/promo-reel/SKILL.md               # promo video: subject × style, gates
skills/promo-reel/engine/                #   stage.html + styles.js (6 styles) + render.mjs
skills/promo-reel/references/            #   styles.md, research.md (Meta/TikTok), motion.md (Kling)
skills/promo-reel/examples/              #   the six example specs (2026-11-06)
skills/guided-reel/SKILL.md              # Shadi explainer reel: steps + gates
skills/guided-reel/scripts/reel.py       #   the builder (Chrome renders, ffmpeg composites)
skills/guided-reel/assets/shadi/         #   blue-screen poses: stand.png, point.png
skills/guided-reel/references/           #   shadi.md (look, voice, lip-sync), screens.md,
                                         #   reel-json.md (spec format, QA, flicker)
skills/guided-reel/examples/invite-friend/reel.json
```

## Adding an operator

1. `agents/<name>.md` — front matter (`name`, a `description` that says when to use it **and
   when not to**, `tools:`), then a Step 0 that loads
   `${CLAUDE_PLUGIN_ROOT}/context/<name>/CORE.md` before anything else.
2. `context/<name>/CORE.md` — the mission in one line, the few things that matter most, the
   ground truth it should never have to rediscover, the hard limits, and the open questions a
   human still owns.
3. Register the plugin in `.claude-plugin/marketplace.json` and bump `metadata.version`.

Write it as a **department head, not an engineer**: its product is something a human reads,
and its gate is that human's "yes".
