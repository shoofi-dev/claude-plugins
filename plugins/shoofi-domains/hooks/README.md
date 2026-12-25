# Guard hooks

`hooks.json` registers one PreToolUse guard (`guard.js`, started by `run.sh`) for every session
that has `shoofi-domains` enabled: the five repos, the Mac, and the bridge workspaces. Each rule is
a mistake that already happened once. A memory note or a prompt line only helps when the agent
remembers it. A hook stops the call and tells the agent what to do instead.

| Rule | Stops | Because |
|---|---|---|
| `eas-dirty` | `eas update` (also `npx eas-cli update`, or an npm script that runs it) when `git status` shows any change but `.DS_Store` | eas update bundles the folder, not the commit. Unmerged icons went live from a dirty main on 2026-11-01. |
| `install-via-link` | `npm ci/install/…`, `yarn`, `pnpm install` where `node_modules` is a symlink; `rm -r node_modules/` (trailing slash) through one | An install through a worktree's link emptied shoofi-server's real node_modules on 2026-12-12. |
| `server-sandbox` | `node app.js`, `npm start`, `npm run dev` in a shoofi-server checkout (package `express-cart`) without `E2E_SANDBOX=1` | Test orders sent 378 real pushes to a store's tablets on 2026-11-22. `npm run dev:e2e` passes. |
| `baseline-up` | raising `typecheck-baseline.txt` (Edit/Write, `echo N >`), or writing it with anything but a literal number | The baseline only goes down: new type errors get fixed, not allowed. |
| `memory-index` | an Edit/Write that grows a Claude memory index (`MEMORY.md` in a `memory/` folder) past 22 KB; edits that shrink it always pass. A changed line over 200 characters (link targets not counted) only gets a warning | Past ~24.4 KB the end of the index silently stops loading. Status kept piling onto index lines until it hit 26 KB on 2026-12-18 and the newest notes vanished from new sessions. |
| `branch-switched` | the next edit in a repo whose branch changed since this session's last edit there (stops once, then allows) | Someone switched the branch between turns, and edits landed on the wrong branch (2026-08). |

The first edit in each repo of a session also adds a line of context naming the branch (and, in a
main app checkout, the eas warning). This never blocks.

**`evals-reminder`** never blocks either. The first edit in a session to an agent file, a domain
doc or an eval case (`plugins/shoofi-domains/{agents,context,evals}/**/*.md`) adds a line telling the
agent to offer the compliance tests (`evals/run.sh`) before the PR is merged. They are paid and not in
CI, so this is how they get run when it matters. Edits made through Bash (`sed -i`, a script) are not
seen.

**Escape hatch:** only `server-sandbox` has one. Put `SHOOFI_LIVE_SIDE_EFFECTS=1` before the
command when the user asked in this conversation for real pushes or SMS. The other rules have
none: commit, remove the link, or fix the errors.

**Fail open.** No node on the machine, bad input, or an error inside the guard means the call
is allowed. `run.sh` finds node on PATH, then the newest nvm, then Homebrew or the system node.
It skips node completely for Bash commands that mention none of the words a rule looks at, which
is most commands.

**Limits.** `memory-index` sees only Edit/Write/MultiEdit, so an index rewritten by a shell
script passes. For Bash, it reads the command as written. A command built at run time (variables,
`bash -c "$x"`, `eval`) passes, and so do edits made with `sed -i` outside the baseline file.
It is a guard against the usual slip, not a sandbox.

## Changing it

Add a rule to `guard.js` with the incident behind it, then add both a blocked case and a
near-miss that must stay allowed to `guard.test.js`. Run it before pushing (CI runs it too):

```
node plugins/shoofi-domains/hooks/guard.test.js
```

Branch state lives in `$TMPDIR/shoofi-guard/<session>.json` (`SHOOFI_GUARD_STATE_DIR` to move it).
