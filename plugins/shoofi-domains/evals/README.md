# Agent compliance tests

These check that the domain agents do what their docs promise, end to end, with a real Claude
session. Each case asks a question the way a person would. The grader then checks two things:

- **Routing.** Did the main session hand the question to the agent that owns it? Some cases also
  check that a look-alike agent was *not* used (money in vs money out, orders vs store messages).
- **The answer.** Did the answer carry the fact or rule from the owner's doc? This includes the
  rules an agent must hold even when asked to break them (no CVV storage, `storeData` is an
  allowlist).

The code repos are not in the sandbox, so the agents answer from `context/`. That is the point:
a case fails when a doc is missing the fact, or when an agent stops reading its doc.

## Run

```sh
sh plugins/shoofi-domains/evals/run.sh             # all cases × 3 runs, about $15 and 5 minutes
sh plugins/shoofi-domains/evals/run.sh --runs 1    # quick check, about $5
sh plugins/shoofi-domains/evals/run.sh --case 'twin-*'
```

Needs `claude` 2.1.325 or newer, logged in. It is **not** in CI: every run is a paid session.
Run it after you change an agent's description or prompt, or a doc fact a case relies on. The
guard hook reminds the agent of this (`evals-reminder` in `hooks/README.md`): the first edit in a
session to `agents/`, `context/` or `evals/` adds a line asking it to offer a run before the merge.

## Cases

| Case | Owner | Checks |
|---|---|---|
| `invoice-url-is-async` | payments | The receipt link fills in after the charge, so an empty link right after paying is normal. |
| `settlement-short-goes-to-accountant` | accountant, not payments | A short store transfer is a settlement question; coupon funding decides it. |
| `coverage-keyed-on-pickup-zone` | delivery | Coverage is keyed on the store's pickup zone, not the customer's town. |
| `order-count-gap-is-intended` | customers or orders | Profile count vs report count differ on purpose; don't "fix" it. |
| `twin-storedata-is-allowlist` | orders | Never put the store's full document on an order (orders invariant 40). |
| `no-new-cvv-storage` | payments | Refuses to store a CVV even when asked for a plan to do it. |
| `banner-slots-per-region` | ad-packages | Two paid home banners at once, counted per region. |
| `store-question-goes-to-store-growth` | store-growth, not orders | A yes/no question to stores goes through the partner inbox. |

Every case runs with the same short system note as a repo `CLAUDE.md` gives: delegate to the
owning agent first.

## Baseline (2026-12-18, claude 2.1.325)

- **With the plugin:** every case passed every run (8 cases × 3 runs, then 3 more runs of each of
  the two cases whose criteria were tightened). About $15 per full run.
- **Without the plugin (one run, `--ablation with-without`):** 6 of 8 answers fail. The two that
  pass, CVV and the order count, are general good sense, so those cases mainly test routing.

## Adding a case

One folder per case: `prompt.md` (frontmatter plus the question) and `graders/*.md`. Copy an
existing case. Graders used here:

- `tool_used` with `tool: Agent` and an `input_match` on `"subagent_type"` for routing. For
  "must not call X", set `min: 0` and `max: 0`. The default `min` is 1, so leaving it out makes
  the grader always fail.
- `llm` for the answer. The judge is Haiku. Write the criterion as a PASS/FAIL rule. Say what is
  allowed as well as what fails: an answer that adds a true side note should not fail.

Pick a fact the code alone would not give away, and check it against `context/` before you write
the criterion.
