#!/usr/bin/env node
'use strict';

/**
 * PreToolUse guard for the Shoofi repos. Each rule below is a mistake that
 * already happened once; the reason text tells Claude what to do instead.
 *
 *   eas-dirty         `eas update` with uncommitted files (it bundles the folder,
 *                     not the commit: icons went live from a dirty main, 2026-11-01)
 *   install-via-link  npm/yarn/pnpm install, or `rm -r node_modules/`, where
 *                     node_modules is a symlink (emptied shoofi-server's real
 *                     node_modules through a worktree link, 2026-12-12)
 *   server-sandbox    starting shoofi-server without E2E_SANDBOX=1 (378 real
 *                     pushes to a store's tablets from test orders, 2026-11-22)
 *   baseline-up       raising typecheck-baseline.txt to get past the gate
 *   branch-switched   the branch of a repo changed between two edits of one
 *                     session (someone switched it; edits landed on the wrong
 *                     branch twice, 2026-08)
 *   evals-reminder    never blocks: the first edit in a session to an agent file,
 *                     a domain doc or an eval case says to run the compliance
 *                     tests (evals/run.sh), which are paid and not in CI
 *
 * Reads the hook input on stdin, prints a PreToolUse JSON answer or nothing.
 * Any error inside the guard allows the call: a broken guard must never stop work.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const BASELINE = 'typecheck-baseline.txt';
const MAX_LISTED = 8;

// ---------------------------------------------------------------- shell parsing

/** Drop here-document bodies, so text inside a commit message is not read as a command. */
function stripHeredocs(cmd) {
  const lines = cmd.split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    out.push(lines[i]);
    const m = /<<-?\s*(['"]?)([A-Za-z_][\w-]*)\1/.exec(lines[i]);
    if (!m) continue;
    const tag = m[2];
    while (i + 1 < lines.length && lines[i + 1].trim() !== tag) i++;
    i++; // the terminator line
  }
  return out.join('\n');
}

/**
 * Split a command line into simple commands (on ; && || | & and newlines) and
 * each into words, honouring quotes. Redirections stay as words (`>`, `>file`).
 */
function parse(cmd) {
  const src = stripHeredocs(cmd);
  const segs = [];
  let words = [];
  let word = '';
  let has = false;
  let q = null;
  const endWord = () => { if (has) words.push(word); word = ''; has = false; };
  const endSeg = () => { endWord(); if (words.length) segs.push(words); words = []; };
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === q) q = null;
      else if (c === '\\' && q === '"' && i + 1 < src.length) word += src[++i];
      else word += c;
      continue;
    }
    if (c === "'" || c === '"') { q = c; has = true; continue; }
    if (c === '\\' && i + 1 < src.length) {
      if (src[i + 1] === '\n') { i++; continue; } // line continuation
      word += src[++i]; has = true; continue;
    }
    if (c === '\n' || c === ';' || c === '|' || c === '&' || c === '(' || c === ')') {
      if (c === '&' && src[i - 1] === '>') { word += c; has = true; continue; } // 2>&1
      if (c === '&' && src[i + 1] === '>') { word += c; has = true; continue; } // &>file
      endSeg();
      continue;
    }
    if (c === ' ' || c === '\t') { endWord(); continue; }
    if (c === '#' && !has) { while (i + 1 < src.length && src[i + 1] !== '\n') i++; continue; }
    word += c; has = true;
  }
  endSeg();
  return segs;
}

const ASSIGN = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/s;
const WRAPPERS = new Set(['sudo', 'nohup', 'time', 'exec', 'command', 'nice']);

/** Leading NAME=value words and wrappers (env, nohup …) peeled off a simple command. */
function split(words) {
  const env = {};
  let i = 0;
  for (; i < words.length; i++) {
    const w = words[i];
    const m = ASSIGN.exec(w);
    if (m) { env[m[1]] = m[2]; continue; }
    if (WRAPPERS.has(w)) continue;
    if (w === 'env') {
      while (i + 1 < words.length && words[i + 1].startsWith('-')) i++;
      continue;
    }
    break;
  }
  return { env, cmd: words[i], args: words.slice(i + 1) };
}

const expandHome = (p) => (p === '~' ? os.homedir() : p.startsWith('~/') ? path.join(os.homedir(), p.slice(2)) : p);
const resolveIn = (cwd, p) => path.resolve(cwd, expandHome(p));
const truthy = (v) => v != null && v !== '' && v !== '0' && v.toLowerCase() !== 'false';

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}
function isSymlink(p) {
  try { return fs.lstatSync(p).isSymbolicLink(); } catch { return false; }
}
const isServerDir = (dir) => {
  const pkg = readJson(path.join(dir, 'package.json'));
  return !!pkg && pkg.name === 'express-cart' && fs.existsSync(path.join(dir, 'app.js'));
};

// ---------------------------------------------------------------- Bash rules

function easDirty(dir) {
  let out;
  try {
    out = execFileSync('git', ['-C', dir, 'status', '--porcelain', '--untracked-files=all'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000,
    });
  } catch { return null; } // not a git folder: nothing to compare with
  const files = out.split('\n').filter((l) => l.trim() && !/(^|\/)\.DS_Store$/.test(l.slice(3)));
  if (!files.length) return null;
  const list = files.slice(0, MAX_LISTED).map((l) => `  ${l}`).join('\n');
  const more = files.length > MAX_LISTED ? `\n  … and ${files.length - MAX_LISTED} more` : '';
  return `[eas-dirty] Blocked \`eas update\` in ${dir}: the folder has uncommitted changes, and eas update ` +
    `publishes the files on disk, not the commit, so they would reach every phone while existing in no branch ` +
    `(this sent unmerged icons live on 2026-11-01).\n${list}${more}\n` +
    `Commit them on the branch being published, or stash them, then run it again. Do not stash or discard ` +
    `someone else's work without asking.`;
}

function installViaLink(dir, what) {
  const nm = path.join(dir, 'node_modules');
  if (!isSymlink(nm)) return null;
  let target = '';
  try { target = fs.realpathSync(nm); } catch { /* dangling */ }
  return `[install-via-link] Blocked \`${what}\` in ${dir}: node_modules there is a symlink` +
    `${target ? ` to ${target}` : ''}, so the install would delete and rewrite the REAL node_modules of ` +
    `another checkout (this emptied shoofi-server's on 2026-12-12 and broke every linked worktree).\n` +
    `If this worktree needs its own install: \`rm node_modules\` (no -r, no trailing slash: removes only the link), ` +
    `then install.`;
}

function rmViaLink(cwd, args) {
  if (!args.some((a) => /^-[A-Za-z]*[rR]/.test(a) || a === '--recursive')) return null;
  for (const a of args) {
    if (a.startsWith('-')) continue;
    const m = /^(.*node_modules)(\/\*?|\/\.)$/.exec(a);
    if (!m) continue;
    const p = resolveIn(cwd, m[1]);
    if (isSymlink(p)) {
      return `[install-via-link] Blocked \`rm ${args.join(' ')}\`: ${p} is a symlink, and the trailing slash makes rm ` +
        `delete what it points to (another checkout's real node_modules). To drop only the link: \`rm ${m[1]}\`.`;
    }
  }
  return null;
}

function serverSandbox(dir, env) {
  if (!isServerDir(dir)) return null;
  if (truthy(env.E2E_SANDBOX)) return null;
  if (truthy(env.SHOOFI_LIVE_SIDE_EFFECTS)) return null;
  return `[server-sandbox] Blocked starting shoofi-server (${dir}) without E2E_SANDBOX=1. Without it a local server ` +
    `sends REAL Expo pushes, SMS and HYP calls (test orders sent 378 pushes to a store's tablets on 2026-11-22).\n` +
    `Start it with E2E_SANDBOX=1 in front (e.g. \`E2E_SANDBOX=1 PORT=19113 NODE_ENV=development node app.js\`, or ` +
    `\`npm run dev:e2e\`); /health then answers sandbox: true. The sandbox does not stub the WhatsApp OTP or the ` +
    `report-PDF upload. Only if the user asked in this conversation for real pushes/SMS, put ` +
    `SHOOFI_LIVE_SIDE_EFFECTS=1 in front instead.`;
}

/** The number an `echo N` / `printf 'N\n'` writes, or null when it is not a literal. */
function literalNumber(cmd, args) {
  const vals = [];
  for (let i = 0; i < args.length; i++) {
    const r = /^\d*>>?(.*)$/.exec(args[i]);
    if (r) { if (!r[1]) i++; continue; } // a redirect and its target
    if (!args[i].startsWith('-')) vals.push(args[i]);
  }
  if (cmd === 'echo' && vals.length === 1 && /^\d+$/.test(vals[0])) return Number(vals[0]);
  if (cmd === 'printf' && vals.length === 1 && /^\d+(\\n)?$/.test(vals[0])) return Number(vals[0].replace(/\\n$/, ''));
  return null;
}

function currentBaseline(file) {
  try {
    const t = fs.readFileSync(file, 'utf8').trim();
    return /^\d+$/.test(t) ? Number(t) : null;
  } catch { return null; }
}

function baselineUp(file, next) {
  const cur = currentBaseline(file);
  if (next === null) {
    return `[baseline-up] Blocked a write to ${file} that is not a literal number. The baseline may only go down. ` +
      `Run \`npm run typecheck\`, count the errors, and write the number itself: \`echo <n> > ${BASELINE}\`.`;
  }
  if (cur === null || next <= cur) return null;
  return `[baseline-up] Blocked raising ${file} from ${cur} to ${next}. The baseline only goes down: new type ` +
    `errors must be fixed, not allowed. Run \`npm run typecheck\` and fix what the change added.`;
}

/** Bash: the baseline file written by a redirect, tee, sed -i, cp or mv in this simple command. */
function baselineWrite(cwd, cmd, args) {
  let target = null;
  const words = [cmd, ...args]; // after `$(…)` the redirect can be the first word
  for (let i = 0; i < words.length; i++) {
    const redir = /^\d*>>?(.*)$/.exec(words[i]);
    if (redir) {
      const f = redir[1] || words[i + 1];
      if (f && path.basename(f) === BASELINE) target = resolveIn(cwd, f);
    }
  }
  const writers = new Set(['tee', 'sed', 'cp', 'mv', 'perl', 'truncate']);
  if (!target && writers.has(cmd) && (cmd !== 'sed' || args.some((a) => /^-[A-Za-z]*i/.test(a)))) {
    const f = args.find((a) => path.basename(a) === BASELINE);
    if (f) return baselineUp(resolveIn(cwd, f), null);
  }
  if (!target) return null;
  return baselineUp(target, literalNumber(cmd, args));
}

const INSTALL = new Set(['ci', 'install', 'i', 'add', 'uninstall', 'un', 'remove', 'rm', 'update', 'up', 'prune', 'dedupe']);

/** The body of `npm run X` / `npm start` / `yarn X`, read from the package.json in dir. */
function scriptBody(dir, cmd, args) {
  let name = null;
  if (cmd === 'npm' || cmd === 'pnpm') {
    if (args[0] === 'start' || args[0] === 'test') name = args[0];
    else if ((args[0] === 'run' || args[0] === 'run-script') && args[1]) name = args[1];
  } else if (cmd === 'yarn' && args[0] && !INSTALL.has(args[0])) {
    name = args[0] === 'run' ? args[1] : args[0];
  }
  if (!name) return null;
  const pkg = readJson(path.join(dir, 'package.json'));
  return (pkg && pkg.scripts && pkg.scripts[name]) || null;
}

function checkBash(command, startCwd, procEnv, depth = 0) {
  let cwd = startCwd;
  const exported = {};
  for (const words of parse(command)) {
    const { env: own, cmd, args } = split(words);
    if (!cmd) { Object.assign(exported, own); continue; } // a bare assignment
    const env = { ...procEnv, ...exported, ...own };

    if (cmd === 'cd' || cmd === 'pushd') {
      const to = args.find((a) => !a.startsWith('-'));
      cwd = to ? resolveIn(cwd, to) : os.homedir();
      continue;
    }
    if (cmd === 'export') {
      for (const a of args) { const m = ASSIGN.exec(a); if (m) exported[m[1]] = m[2]; }
      continue;
    }

    const prefixAt = args.findIndex((a) => a === '--prefix' || a === '--cwd' || a === '-C');
    const dir = prefixAt >= 0 && args[prefixAt + 1] ? resolveIn(cwd, args[prefixAt + 1]) : cwd;
    // the subcommand, with `--prefix <dir>` and flags skipped
    const sub = args.filter((a, i) => !a.startsWith('-') && !(prefixAt >= 0 && i === prefixAt + 1))[0];

    const hit =
      ((cmd === 'eas' && args[0] === 'update') ||
        (cmd === 'npx' && /^eas(-cli)?(@.*)?$/.test(args[0] || '') && args[1] === 'update'))
        ? easDirty(dir)
        : ((cmd === 'npm' || cmd === 'pnpm') && INSTALL.has(sub)) ||
          (cmd === 'yarn' && (sub === undefined || INSTALL.has(sub)))
          ? installViaLink(dir, `${cmd} ${args.join(' ')}`.trim())
          : cmd === 'rm'
            ? rmViaLink(cwd, args)
            : (cmd === 'node' || cmd === 'nodemon')
              ? (() => {
                const entry = args.find((a) => /(^|\/)app\.js$/.test(a));
                return entry ? serverSandbox(path.dirname(resolveIn(cwd, entry)), env) : null;
              })()
              : null;
    if (hit) return hit;

    const written = baselineWrite(cwd, cmd, args);
    if (written) return written;

    // `npm run dev`, `npm start`: check what the script runs, with this command's env.
    const body = depth < 2 ? scriptBody(dir, cmd, args) : null;
    if (body) {
      const inner = checkBash(body, dir, env, depth + 1);
      if (inner) return inner;
    }
  }
  return null;
}

// ---------------------------------------------------------------- Edit / Write rules

function editedBaseline(input) {
  const ti = input.tool_input || {};
  const file = ti.file_path;
  if (!file || path.basename(file) !== BASELINE) return null;
  let text;
  if (input.tool_name === 'Write') text = ti.content;
  else {
    let cur;
    try { cur = fs.readFileSync(file, 'utf8'); } catch { return null; }
    const edits = input.tool_name === 'MultiEdit' ? ti.edits || [] : [ti];
    text = cur;
    for (const e of edits) {
      if (typeof e.old_string !== 'string') return null;
      text = e.replace_all ? text.split(e.old_string).join(e.new_string) : text.replace(e.old_string, () => e.new_string);
    }
  }
  const t = String(text == null ? '' : text).trim();
  return baselineUp(file, /^\d+$/.test(t) ? Number(t) : null);
}

function repoRoot(file) {
  let dir = path.dirname(path.resolve(file));
  for (;;) {
    if (fs.existsSync(path.join(dir, '.git'))) return dir;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

function branchOf(root) {
  try {
    let gitDir = path.join(root, '.git');
    if (fs.statSync(gitDir).isFile()) {
      const m = /^gitdir:\s*(.+)$/m.exec(fs.readFileSync(gitDir, 'utf8'));
      if (!m) return null;
      gitDir = path.resolve(root, m[1].trim());
    }
    const head = fs.readFileSync(path.join(gitDir, 'HEAD'), 'utf8').trim();
    const m = /^ref:\s*refs\/heads\/(.+)$/.exec(head);
    return m ? m[1] : `(detached at ${head.slice(0, 8)})`;
  } catch { return null; }
}

const stateDir = () => process.env.SHOOFI_GUARD_STATE_DIR || path.join(os.tmpdir(), 'shoofi-guard');

/** First edit of a repo in a session: say which branch. A later edit on another branch: stop once. */
function branchCheck(input) {
  const ti = input.tool_input || {};
  const file = ti.file_path || ti.notebook_path;
  const sid = String(input.session_id || '').replace(/[^\w-]/g, '');
  if (!file || !sid) return null;
  const root = repoRoot(file);
  if (!root) return null;
  const branch = branchOf(root);
  if (!branch) return null;

  const stateFile = path.join(stateDir(), `${sid}.json`);
  const state = readJson(stateFile) || {};
  const before = state[root];
  if (before === branch) return null;
  state[root] = branch;
  try {
    fs.mkdirSync(stateDir(), { recursive: true });
    fs.writeFileSync(stateFile, JSON.stringify(state));
  } catch { /* no state: every edit looks like the first one, which only adds context */ }

  if (before) {
    return {
      deny: `[branch-switched] ${root} is now on \`${branch}\`, but your earlier edits in this session were on ` +
        `\`${before}\`: someone switched the branch since. Do not switch it back (their work may be uncommitted). ` +
        `Run \`git -C ${root} status --short\`; if this edit belongs on \`${before}\`, say so and offer a worktree ` +
        `off that branch. If \`${branch}\` is right, run the edit again (this check stops once per switch).`,
    };
  }
  const pkg = readJson(path.join(root, 'package.json'));
  const mainAppFolder = pkg && pkg.name === 'buffalo' && !root.split(path.sep).includes('worktrees');
  return {
    context: `First edit in ${root} this session; it is on branch \`${branch}\`. Make sure that is the branch this ` +
      `work belongs on.` +
      (mainAppFolder
        ? ' This is a main app checkout that `eas update` publishes from: do not leave changes uncommitted here; ' +
          'prefer a worktree under worktrees/.'
        : ''),
  };
}

const EVAL_INPUT = /(^|\/)plugins\/shoofi-domains\/(agents|context|evals)\/[^]*\.md$/;

/** First edit this session to what the compliance tests depend on: say how to run them. Never blocks. */
function evalsReminder(input) {
  const ti = input.tool_input || {};
  const file = ti.file_path || ti.notebook_path;
  const sid = String(input.session_id || '').replace(/[^\w-]/g, '');
  if (!file || !sid || !EVAL_INPUT.test(path.resolve(file).split(path.sep).join('/'))) return null;
  const stateFile = path.join(stateDir(), `${sid}.json`);
  const state = readJson(stateFile) || {};
  if (state.__evalsReminded) return null;
  state.__evalsReminded = true;
  try {
    fs.mkdirSync(stateDir(), { recursive: true });
    fs.writeFileSync(stateFile, JSON.stringify(state));
  } catch { /* no state: the reminder may repeat, which only adds context */ }
  return {
    context: '[evals-reminder] This edit changes an agent description, a domain doc or an eval case, which the ' +
      'agent compliance tests depend on (they check that a question reaches the right agent and that the answer ' +
      'carries the doc fact). They are not in CI. Before the PR is merged, tell the user and offer to run them: ' +
      '`sh plugins/shoofi-domains/evals/run.sh` (every case, ~$15) or `--case \'<name>\' --runs 1` for the cases ' +
      'this touches (~$0.30-0.70 each). See plugins/shoofi-domains/evals/README.md.',
  };
}

// ---------------------------------------------------------------- entry

function check(input, procEnv = process.env) {
  const tool = input.tool_name;
  if (tool === 'Bash') {
    const cmd = input.tool_input && input.tool_input.command;
    if (typeof cmd !== 'string') return null;
    const deny = checkBash(cmd, input.cwd || process.cwd(), procEnv);
    return deny ? { deny } : null;
  }
  if (tool === 'Edit' || tool === 'Write' || tool === 'MultiEdit' || tool === 'NotebookEdit') {
    const deny = editedBaseline(input);
    if (deny) return { deny };
    const branch = branchCheck(input);
    if (branch && branch.deny) return branch;
    const evals = evalsReminder(input);
    const context = [branch && branch.context, evals && evals.context].filter(Boolean).join('\n');
    return context ? { context } : null;
  }
  return null;
}

function answer(result) {
  if (!result) return '';
  const out = { hookEventName: 'PreToolUse' };
  if (result.deny) {
    out.permissionDecision = 'deny';
    out.permissionDecisionReason = result.deny;
  } else {
    out.additionalContext = result.context;
  }
  return JSON.stringify({ hookSpecificOutput: out });
}

module.exports = { check, answer, parse };

if (require.main === module) {
  let raw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (d) => { raw += d; });
  process.stdin.on('end', () => {
    try {
      const out = answer(check(JSON.parse(raw)));
      if (out) process.stdout.write(out);
    } catch { /* allow */ }
    process.exit(0);
  });
}
