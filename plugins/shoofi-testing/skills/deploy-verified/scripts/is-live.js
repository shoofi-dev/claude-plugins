#!/usr/bin/env node
'use strict';

/**
 * Is a merged change live? Read-only: it never deploys, publishes or writes.
 *
 *   node is-live.js                          every target: live commit, what on main is not live yet
 *   node is-live.js shoofi-server#880 …      is this PR's merge commit live where that repo ships?
 *   node is-live.js shoofi-app@f086048 …     the same for a commit
 *   --json                                   machine output
 *
 * Where each repo goes live, and how the live commit is read:
 *   DigitalOcean App Platform (deploys itself on push to main)  doctl apps list-deployments
 *   phones (EAS update, production branch, published by hand)   eas update:list + update:view
 *   the AI bridge droplet (pulls main itself)                   prod Mongo shoofi.ai-bridges
 * "Contains" is decided by GitHub: compare <commit>...<live> is identical or ahead.
 *
 * Needs on PATH: gh (always), doctl, eas (logged in as the Shoofi Expo account), mongosh
 * (bridge only; URI from shoofi-server/.env.production). A missing tool makes that target
 * "unknown", not a failure.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');

const ORG = 'shoofi-dev';
const ROOT = process.env.SHOOFI_ROOT || path.join(os.homedir(), 'Documents/project/shoofi');

/** Every place a repo goes live. `kind` picks the reader below. */
const TARGETS = [
  { repo: 'shoofi-server', name: 'api (api.shoofi.app)', kind: 'do', app: '86098862-56a5-4d80-a1f1-9536c9bc1bcc' },
  { repo: 'shoofi-delivery-web', name: 'admin (admin.shoofi.app)', kind: 'do', app: '55ab367b-42cd-444c-b586-9ea4689ddbba' },
  { repo: 'shoofi-app', name: 'customer phones (EAS production)', kind: 'eas' },
  { repo: 'shoofi-partner', name: 'store tablets (EAS production)', kind: 'eas' },
  { repo: 'shoofi-shoofir', name: 'courier phones (EAS production)', kind: 'eas' },
  { repo: 'shoofi-bridge', name: 'AI bridge droplet', kind: 'bridge' },
  { repo: 'claude-plugins', name: 'plugins on the AI bridge', kind: 'bridge-plugins' },
  { repo: 'shoofi-kopa', name: 'kopa (kopa.shoofi.app)', kind: 'do', app: '8f7a9803-95d3-4dbf-9d7a-e81aa4944f9a' },
  { repo: 'shoofi-website', name: 'website (shoofi.app)', kind: 'do', app: '1fff3df0-85ae-44dd-8394-c6572d0f1a9d' },
  { repo: 'shoofi-app', name: 'customer web build', kind: 'do', app: 'acec1038-28b2-4ee6-86b8-0d68b1830336', minor: true },
  { repo: 'shoofi-partner', name: 'partner web build', kind: 'do', app: 'c20e7ee3-c987-4180-ba33-a5296f33cd11', minor: true },
  { repo: 'shoofi-shoofir', name: 'courier web build', kind: 'do', app: '825b2849-6e83-426c-a8b4-1558a24a9a44', minor: true },
];

const IN_PROGRESS = new Set(['PENDING_BUILD', 'BUILDING', 'PENDING_DEPLOY', 'DEPLOYING']);

function run(cmd, args, opts = {}) {
  return new Promise((resolve) => {
    execFile(cmd, args, { maxBuffer: 32 << 20, timeout: 90000, ...opts }, (err, stdout, stderr) => {
      resolve({ ok: !err, out: String(stdout || ''), err: String(stderr || (err && err.message) || '') });
    });
  });
}
const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
/** eas prints upgrade banners around its JSON: take the outermost JSON value. */
function easJson(s) {
  const i = s.search(/[[{]/);
  const j = Math.max(s.lastIndexOf('}'), s.lastIndexOf(']'));
  return i >= 0 && j > i ? json(s.slice(i, j + 1)) : null;
}

// ---------------------------------------------------------------- GitHub

const compareCache = new Map();
/** GitHub compare base...head: does head contain base, and what is head missing from it. */
async function compare(repo, base, head) {
  const key = `${repo}:${base}...${head}`;
  if (!compareCache.has(key)) {
    compareCache.set(key, run('gh', ['api', `repos/${ORG}/${repo}/compare/${base}...${head}`,
      '--jq', '{status, ahead_by, behind_by, commits: [.commits[] | {sha: .sha[0:7], title: (.commit.message | split("\\n")[0])}]}'])
      .then((r) => (r.ok ? json(r.out) : null)));
  }
  return compareCache.get(key);
}
const contains = (c) => !!c && (c.status === 'identical' || c.status === 'ahead');

async function mainSha(repo) {
  const r = await run('gh', ['api', `repos/${ORG}/${repo}/commits/main`, '--jq', '.sha']);
  return r.ok ? r.out.trim() : null;
}

async function resolveWanted(arg) {
  const pr = /^([\w.-]+)#(\d+)$/.exec(arg);
  if (pr) {
    const r = await run('gh', ['pr', 'view', pr[2], '-R', `${ORG}/${pr[1]}`, '--json', 'state,mergeCommit,title,mergedAt']);
    const p = r.ok ? json(r.out) : null;
    if (!p) return { repo: pr[1], label: arg, error: `cannot read PR ${arg}` };
    if (p.state !== 'MERGED') return { repo: pr[1], label: arg, title: p.title, error: `not merged (${p.state.toLowerCase()})` };
    return { repo: pr[1], label: arg, title: p.title, sha: p.mergeCommit.oid, mergedAt: p.mergedAt };
  }
  const at = /^([\w.-]+)@([0-9a-f]{7,40})$/.exec(arg);
  if (at) return { repo: at[1], label: arg, sha: at[2] };
  return { label: arg, error: 'expected <repo>#<pr> or <repo>@<sha>' };
}

// ---------------------------------------------------------------- live readers

async function liveDo(t) {
  const r = await run('doctl', ['apps', 'list-deployments', t.app, '-o', 'json']);
  const list = r.ok ? json(r.out) : null;
  if (!Array.isArray(list)) return { error: `doctl: ${(r.err || 'no output').split('\n')[0]}` };
  const sha = (d) => d.cause_details && d.cause_details.git_push && d.cause_details.git_push.commit_sha;
  const active = list.find((d) => d.phase === 'ACTIVE');
  const pending = list.filter((d) => IN_PROGRESS.has(d.phase) && sha(d));
  const newest = list[0];
  return {
    sha: active && sha(active),
    at: active && active.updated_at,
    pending: pending.map((d) => ({ sha: sha(d), phase: d.phase })),
    failed: newest && newest.phase === 'ERROR' ? { sha: sha(newest), at: newest.created_at } : null,
  };
}

async function liveEas(t) {
  const dir = path.join(ROOT, t.repo);
  if (!fs.existsSync(path.join(dir, 'app.json'))) return { error: `no checkout at ${dir} (eas reads the project id there; set SHOOFI_ROOT)` };
  // The runtime main targets, read from GitHub (the local checkout may be on another branch).
  const app = await run('gh', ['api', `repos/${ORG}/${t.repo}/contents/app.json?ref=main`, '--jq', '.content']);
  const cfg = app.ok ? json(Buffer.from(app.out, 'base64').toString('utf8')) : null;
  const runtime = cfg && cfg.expo && cfg.expo.runtimeVersion;
  const list = await run('eas', ['update:list', '--branch', 'production', '--json', '--non-interactive', '--limit', '15'], { cwd: dir });
  const page = list.ok && easJson(list.out);
  const groups = page && page.currentPage;
  if (!Array.isArray(groups)) return { error: `eas update:list: ${(list.err || list.out).split('\n').filter(Boolean).pop() || 'no output'} (eas login?)` };
  const forRuntime = groups.find((g) => !runtime || g.runtimeVersion === runtime);
  if (!forRuntime) return { error: `no production update for runtime ${runtime} (main's) among the last ${groups.length}`, runtime };
  const view = await run('eas', ['update:view', forRuntime.group, '--json'], { cwd: dir });
  const updates = view.ok && easJson(view.out);
  const u = Array.isArray(updates) && updates[0];
  if (!u || !u.gitCommitHash) return { error: `eas update:view ${forRuntime.group}: no commit recorded` };
  return {
    sha: u.gitCommitHash,
    at: u.createdAt,
    detail: `group ${forRuntime.group.slice(0, 8)}, runtime ${u.runtimeVersion}, ${[...new Set(updates.map((x) => x.platform))].join('+')}, "${u.message}"`,
  };
}

let bridgeDoc;
function readBridge() {
  if (bridgeDoc) return bridgeDoc;
  const env = path.join(ROOT, 'shoofi-server/.env.production');
  bridgeDoc = (async () => {
    let uri;
    try {
      const line = fs.readFileSync(env, 'utf8').split('\n').find((l) => l.startsWith('DB_CONNECTION_STRING='));
      uri = line && line.slice('DB_CONNECTION_STRING='.length).trim().replace(/^["']|["']$/g, '')
        .replace(/([?&])replicaSet=[^&]*&?/, '$1').replace(/[?&]$/, ''); // the stale replicaSet param times out
    } catch { /* below */ }
    if (!uri) return { error: `no DB_CONNECTION_STRING in ${env}` };
    const r = await run('mongosh', [uri, '--quiet', '--eval',
      'JSON.stringify(db.getSiblingDB("shoofi").getCollection("ai-bridges").find({}, {version:1, lastSeenAt:1, plugins:1}).sort({lastSeenAt:-1}).limit(1).toArray()[0] || null)']);
    const doc = r.ok ? json(r.out.trim().split('\n').pop()) : null;
    return doc || { error: `mongosh: ${(r.err || 'no bridge record').split('\n')[0]}` };
  })();
  return bridgeDoc;
}

async function liveBridge() {
  const b = await readBridge();
  if (b.error) return b;
  return { sha: b.version, at: b.lastSeenAt, detail: `last heartbeat ${b.lastSeenAt}` };
}

async function liveBridgePlugins() {
  const b = await readBridge();
  if (b.error) return b;
  const p = b.plugins || {};
  const shas = [...new Set(Object.values(p.versions || {}))];
  if (!shas.length) return { error: 'the bridge reports no plugin versions' };
  const failed = (p.failed || []).length ? `; FAILED: ${p.failed.join(', ')}` : '';
  // Plugins refresh separately; the oldest one decides whether a change reached all of them.
  return { sha: shas.sort()[0], shas, at: p.at, detail: `refreshed ${p.at}${shas.length > 1 ? `, versions differ: ${shas.join(' ')}` : ''}${failed}` };
}

const READ = { do: liveDo, eas: liveEas, bridge: liveBridge, 'bridge-plugins': liveBridgePlugins };
// One read per target per run: checking many PRs must not re-run eas/doctl for each.
const liveCache = new Map();
const READERS = Object.fromEntries(Object.keys(READ).map((k) => [k, (t) => {
  if (!liveCache.has(t)) liveCache.set(t, READ[k](t));
  return liveCache.get(t);
}]));

// ---------------------------------------------------------------- verdicts

async function verdictFor(t, live, wanted) {
  if (live.error) return { state: 'UNKNOWN', why: live.error };
  if (!live.sha) return { state: 'UNKNOWN', why: 'no live commit reported' };
  const shas = live.shas || [live.sha];
  const results = await Promise.all(shas.map((s) => compare(t.repo, wanted, s)));
  if (results.some((c) => !c)) return { state: 'UNKNOWN', why: `GitHub compare failed for ${wanted.slice(0, 7)} vs ${live.sha.slice(0, 7)}` };
  if (results.every(contains)) return { state: 'LIVE' };
  for (const p of live.pending || []) {
    if (contains(await compare(t.repo, wanted, p.sha))) return { state: 'DEPLOYING', why: `${p.phase.toLowerCase()} ${p.sha.slice(0, 7)}` };
  }
  if (live.failed && contains(await compare(t.repo, wanted, live.failed.sha))) {
    return { state: 'FAILED', why: `the deployment of ${live.failed.sha.slice(0, 7)} ended in ERROR (${live.failed.at})` };
  }
  const why = {
    eas: 'not published: phones get it only from an eas update of main',
    do: 'the active build is older and nothing containing it is building',
    bridge: 'the bridge pulls main every 2 min but waits while a ticket runs, and rolls back a commit whose tests fail',
    'bridge-plugins': 'the bridge refreshes plugins hourly and at restart',
  }[t.kind];
  return { state: 'NOT LIVE', why };
}

async function statusAll() {
  const rows = await Promise.all(TARGETS.map(async (t) => {
    const live = await READERS[t.kind](t);
    if (live.error) return { t, live, state: 'UNKNOWN', why: live.error };
    const main = await mainSha(t.repo);
    const c = main && live.sha ? await compare(t.repo, live.sha, main) : null;
    const missing = c ? c.commits : null;
    return { t, live, main, missing, state: c ? (c.ahead_by === 0 ? 'UP TO DATE' : 'BEHIND') : 'UNKNOWN' };
  }));
  return rows;
}

// ---------------------------------------------------------------- output

const short = (s) => (s ? s.slice(0, 7) : '-------');
const day = (s) => (s ? String(s).replace('T', ' ').slice(0, 16) : '');

function printAll(rows) {
  for (const r of rows) {
    const head = `${r.state.padEnd(11)} ${r.t.repo.padEnd(20)} ${r.t.name}${r.t.minor ? ' (minor)' : ''}`;
    console.log(head);
    if (r.live.error) { console.log(`            ${r.why}`); continue; }
    console.log(`            live ${short(r.live.sha)} ${day(r.live.at)}${r.live.detail ? ` · ${r.live.detail}` : ''}`);
    for (const p of r.live.pending || []) console.log(`            ${p.phase.toLowerCase()} now: ${short(p.sha)}`);
    if (r.live.failed) console.log(`            last deployment FAILED: ${short(r.live.failed.sha)} ${day(r.live.failed.at)}`);
    const merges = (r.missing || []).filter((c) => /^Merge pull request/.test(c.title));
    for (const c of merges.slice(0, 8)) console.log(`            not live: ${c.sha} ${c.title.replace(/^Merge pull request /, '').replace(/ from [\w-]+\//, ' ')}`);
    if (merges.length > 8) console.log(`            … and ${merges.length - 8} more PRs`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const wantedArgs = args.filter((a) => !a.startsWith('--'));

  if (!wantedArgs.length) {
    const rows = await statusAll();
    if (asJson) console.log(JSON.stringify(rows.map((r) => ({ repo: r.t.repo, target: r.t.name, state: r.state, live: r.live, main: r.main, notLive: r.missing })), null, 2));
    else printAll(rows);
    return;
  }

  // Several at a time: each is a few GitHub calls, and the live reads are shared.
  const out = new Array(wantedArgs.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(6, wantedArgs.length) }, async () => {
    while (next < wantedArgs.length) {
      const i = next++;
      out[i] = await check(wantedArgs[i]);
    }
  }));
  async function check(arg) {
    const w = await resolveWanted(arg);
    const targets = TARGETS.filter((t) => t.repo === w.repo);
    if (!w.error && !targets.length) w.error = `no live target known for ${w.repo} (it ships nowhere this script reads)`;
    if (w.error) return { ...w, targets: [] };
    const rows = await Promise.all(targets.map(async (t) => {
      const live = await READERS[t.kind](t);
      return { target: t.name, minor: !!t.minor, live: live.sha || null, liveAt: live.at || null, detail: live.detail, ...(await verdictFor(t, live, w.sha)) };
    }));
    return { ...w, targets: rows };
  }
  if (asJson) { console.log(JSON.stringify(out, null, 2)); return; }
  for (const w of out) {
    console.log(`${w.label}${w.title ? ` — ${w.title}` : ''}${w.sha ? ` (${short(w.sha)}${w.mergedAt ? `, merged ${day(w.mergedAt)}` : ''})` : ''}`);
    if (w.error) { console.log(`  ${w.error}`); continue; }
    for (const r of w.targets) {
      console.log(`  ${r.state.padEnd(9)} ${r.target}${r.minor ? ' (minor)' : ''}${r.live ? ` · live ${short(r.live)} ${day(r.liveAt)}` : ''}${r.why ? ` · ${r.why}` : ''}`);
    }
  }
}

main().catch((e) => { console.error(e.stack || String(e)); process.exit(1); });
