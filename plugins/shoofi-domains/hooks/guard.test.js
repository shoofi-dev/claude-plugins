#!/usr/bin/env node
'use strict';

// node plugins/shoofi-domains/hooks/guard.test.js : builds throwaway folders, no dependencies.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'shoofi-guard-test-'));
process.env.SHOOFI_GUARD_STATE_DIR = path.join(tmp, 'state');
const { check, answer, parse } = require('./guard');

let failed = 0;
const t = (name, ok) => { if (!ok) failed++; console.log(`${ok ? '✓' : '✗'} ${name}`); };
const git = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { stdio: 'pipe' });
const mk = (p, text = '') => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); };
const bash = (command, cwd, env = {}) => check({ tool_name: 'Bash', tool_input: { command }, cwd }, env);
const denied = (r, tag) => !!(r && r.deny && r.deny.startsWith(`[${tag}]`));

function repo(name, pkgName) {
  const dir = path.join(tmp, name);
  mk(path.join(dir, 'package.json'), JSON.stringify({
    name: pkgName,
    scripts: { start: 'NODE_ENV=production node app.js', dev: 'NODE_ENV=development node app.js', 'dev:e2e': 'E2E_SANDBOX=1 NODE_ENV=development node app.js', publish: 'eas update --branch production' },
  }));
  git(tmp, 'init', '-q', '-b', 'main', dir);
  git(dir, '-c', 'user.email=t@t', '-c', 'user.name=t', 'add', '.');
  git(dir, '-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'init');
  return dir;
}

// ---- parsing
t('parse: quotes and separators', JSON.stringify(parse(`cd "a b" && echo 'x;y' | wc`)) === JSON.stringify([['cd', 'a b'], ['echo', 'x;y'], ['wc']]));
t('parse: heredoc body is not a command', parse(`git commit -F - <<'EOF'\neas update --branch x\nEOF\necho done`).every((w) => w[0] !== 'eas'));
t('parse: 2>&1 stays one word', parse('npm ci 2>&1 | tail').length === 2);

// ---- eas-dirty
const app = repo('app', 'buffalo');
t('eas update, clean folder: allowed', bash('eas update --branch production', app) === null);
mk(path.join(app, 'components/new-icon.tsx'), 'x');
t('eas update, untracked file: blocked', denied(bash('eas update --branch production --message hi', app), 'eas-dirty'));
t('npx eas-cli update: blocked', denied(bash('npx eas-cli@latest update --auto', app), 'eas-dirty'));
t('cd into the app first: blocked', denied(bash(`cd ${app} && eas update`, tmp), 'eas-dirty'));
t('npm run <script that runs eas update>: blocked', denied(bash('npm run publish', app), 'eas-dirty'));
t('eas update:view is read-only: allowed', bash('eas update:view abc', app) === null);
t('eas update named in a commit message: allowed', bash('git commit -m "eas update after merge"', app) === null);
t('reason lists the file', /components\/new-icon\.tsx/.test(bash('eas update', app).deny));
fs.rmSync(path.join(app, 'components'), { recursive: true });
mk(path.join(app, '.DS_Store'), 'x');
t('only .DS_Store: allowed', bash('eas update', app) === null);

// ---- install-via-link
const real = path.join(tmp, 'real-checkout');
mk(path.join(real, 'node_modules/mongodb/index.js'), 'x');
const wt = path.join(tmp, 'worktrees/server');
fs.mkdirSync(wt, { recursive: true });
fs.symlinkSync(path.join(real, 'node_modules'), path.join(wt, 'node_modules'));
t('npm ci through the link: blocked', denied(bash('npm ci', wt), 'install-via-link'));
t('npm install x through the link: blocked', denied(bash('npm install left-pad', wt), 'install-via-link'));
t('npm --prefix <worktree> ci: blocked', denied(bash(`npm --prefix ${wt} ci`, tmp), 'install-via-link'));
t('yarn through the link: blocked', denied(bash('yarn', wt), 'install-via-link'));
t('npm ci in a real checkout: allowed', bash('npm ci', real) === null);
t('npm test through the link: allowed', bash('npm test', wt) === null);
t('rm -rf node_modules/ (follows the link): blocked', denied(bash('rm -rf node_modules/', wt), 'install-via-link'));
t('rm node_modules (only the link): allowed', bash('rm node_modules', wt) === null);
t('rm -rf node_modules in a real checkout: allowed', bash('rm -rf node_modules/', real) === null);

// ---- server-sandbox
const server = path.join(tmp, 'shoofi-server');
mk(path.join(server, 'package.json'), JSON.stringify({ name: 'express-cart', scripts: { start: 'NODE_ENV=production node app.js', dev: 'NODE_ENV=development node app.js', 'dev:e2e': 'E2E_SANDBOX=1 NODE_ENV=development node app.js' } }));
mk(path.join(server, 'app.js'), '');
t('node app.js without the sandbox: blocked', denied(bash('PORT=19113 node app.js', server), 'server-sandbox'));
t('npm run dev: blocked', denied(bash('npm run dev', server), 'server-sandbox'));
t('npm start: blocked', denied(bash('npm start', server), 'server-sandbox'));
t('node <abs path>/app.js from elsewhere: blocked', denied(bash(`nohup node -r ./quiet.js ${server}/app.js > log 2>&1 &`, tmp), 'server-sandbox'));
t('E2E_SANDBOX=1 node app.js: allowed', bash('E2E_SANDBOX=1 PORT=19113 NODE_ENV=development node app.js', server) === null);
t('npm run dev:e2e: allowed', bash('npm run dev:e2e', server) === null);
t('export E2E_SANDBOX=1 first: allowed', bash('export E2E_SANDBOX=1 && npm run dev', server) === null);
t('E2E_SANDBOX=0: blocked', denied(bash('E2E_SANDBOX=0 node app.js', server), 'server-sandbox'));
t('sandbox already in the session env: allowed', bash('node app.js', server, { E2E_SANDBOX: '1' }) === null);
t('SHOOFI_LIVE_SIDE_EFFECTS=1: allowed', bash('SHOOFI_LIVE_SIDE_EFFECTS=1 node app.js', server) === null);
t('node app.js in another project: allowed', bash('node app.js', real) === null);
t('npm test in the server: allowed', bash('npm test', server) === null);

// ---- baseline-up
const web = repo('web', 'notus-react');
const baseline = path.join(web, 'typecheck-baseline.txt');
fs.writeFileSync(baseline, '267\n');
t('echo lower > baseline: allowed', bash('echo 260 > typecheck-baseline.txt', web) === null);
t('echo higher > baseline: blocked', denied(bash('echo 270 > typecheck-baseline.txt', web), 'baseline-up'));
t('computed value > baseline: blocked', denied(bash('echo $(npm run typecheck | grep -c error) > typecheck-baseline.txt', web), 'baseline-up'));
t('sed -i on baseline: blocked', denied(bash("sed -i '' 's/267/300/' typecheck-baseline.txt", web), 'baseline-up'));
t('cat baseline: allowed', bash('cat typecheck-baseline.txt', web) === null);
const edit = (tool_name, tool_input) => check({ tool_name, tool_input: { file_path: baseline, ...tool_input }, session_id: 's-base' });
t('Write higher: blocked', denied(edit('Write', { content: '300\n' }), 'baseline-up'));
t('Write lower: allowed', !(edit('Write', { content: '250\n' }) || {}).deny);
t('Edit higher: blocked', denied(edit('Edit', { old_string: '267', new_string: '268' }), 'baseline-up'));
t('Edit lower: allowed', !(edit('Edit', { old_string: '267', new_string: '266' }) || {}).deny);

// ---- branch-switched
const srv = repo('srv', 'express-cart');
const file = path.join(srv, 'routes/order.js');
mk(file, '');
const e = (sid) => check({ tool_name: 'Edit', tool_input: { file_path: file, old_string: 'a', new_string: 'b' }, session_id: sid });
const first = e('s1');
t('first edit: context names the branch', !!(first && first.context && /`main`/.test(first.context)));
t('second edit, same branch: silent', e('s1') === null);
git(srv, 'checkout', '-qb', 'feat/other');
t('after a switch: blocked once', denied(e('s1'), 'branch-switched'));
t('retry on the new branch: allowed', e('s1') === null);
t('another session starts fresh', !!(e('s2') || {}).context);
t('main app folder: context warns about eas', /eas update/.test(check({ tool_name: 'Write', tool_input: { file_path: path.join(app, 'x.ts'), content: '' }, session_id: 's3' }).context));
t('no session id: nothing', check({ tool_name: 'Edit', tool_input: { file_path: file } }) === null);

// ---- output shape and the launcher
const out = JSON.parse(answer({ deny: 'no' }));
t('deny answer shape', out.hookSpecificOutput.permissionDecision === 'deny' && out.hookSpecificOutput.hookEventName === 'PreToolUse');
t('nothing to say: empty output', answer(null) === '');

// ---- evals-reminder
const plug = repo('plugins', 'claude-plugins');
const pe = (rel, sid) => check({ tool_name: 'Edit', tool_input: { file_path: path.join(plug, rel), old_string: 'a', new_string: 'b' }, session_id: sid });
const firstPlug = pe('plugins/shoofi-domains/context/payments/CORE.md', 'e1');
t('doc edit: reminds to run the evals', !!(firstPlug && /\[evals-reminder\]/.test(firstPlug.context)));
t('doc edit: branch context still there', /on branch `main`/.test(firstPlug.context));
t('second doc edit, same session: silent', pe('plugins/shoofi-domains/agents/payments.md', 'e1') === null);
t('agent file, new session: reminds', /\[evals-reminder\]/.test((pe('plugins/shoofi-domains/agents/payments.md', 'e2') || {}).context || ''));
t('eval case, new session: reminds', /\[evals-reminder\]/.test((pe('plugins/shoofi-domains/evals/x/prompt.md', 'e3') || {}).context || ''));
const other = pe('plugins/shoofi-domains/hooks/README.md', 'e4');
t('hooks readme: no reminder', !!other && !/evals-reminder/.test(other.context));
const code = check({ tool_name: 'Edit', tool_input: { file_path: path.join(app, 'context/x.md'), old_string: 'a', new_string: 'b' }, session_id: 'e5' });
t('a context/ folder in another repo: no reminder', !code || !/evals-reminder/.test(code.context || ''));

// ---- memory-index
const memDir = path.join(tmp, 'home/.claude/projects/p/memory');
const idx = path.join(memDir, 'MEMORY.md');
const line = (i) => `- [Note ${i}](note-${i}.md) — what the note is about\n`;
mk(idx, '# Memory index\n' + Array.from({ length: 400 }, (_, i) => line(i)).join('')); // ~20.8 KB
const mi = (tool, extra) => check({ tool_name: tool, tool_input: { file_path: idx, ...extra }, session_id: 'm1' });
const big = '- [Big](big.md) — ' + 'x'.repeat(150) + '\n';
t('memory index: small append allowed', !denied(mi('Edit', { old_string: line(399), new_string: line(399) + line(400) }), 'memory-index'));
t('memory index: append past 22 KB blocked', denied(mi('Edit', { old_string: line(399), new_string: line(399) + big.repeat(10) }), 'memory-index'));
t('memory index: Write past 22 KB blocked', denied(mi('Write', { content: 'x'.repeat(23000) }), 'memory-index'));
fs.writeFileSync(idx, 'x'.repeat(26000));
t('memory index: already over, shrinking edit allowed', !denied(mi('Write', { content: 'x'.repeat(25000) }), 'memory-index'));
t('memory index: already over, growing edit blocked', denied(mi('Write', { content: 'x'.repeat(26001) }), 'memory-index'));
fs.writeFileSync(idx, '# Memory index\n' + line(1));
const longLine = '- [Long](long.md) — ' + 'status '.repeat(40);
const warn = mi('Edit', { old_string: line(1), new_string: line(1) + longLine + '\n' });
t('memory index: long new line warns, not blocks', !!(warn && !warn.deny && /\[memory-index\]/.test(warn.context)));
const linky = '- iOS: ' + Array.from({ length: 5 }, (_, i) => `[t${i}](a-very-long-note-file-name-number-${i}.md)`).join(' · ');
t('memory index: link targets do not count', !/memory-index/.test((mi('Edit', { old_string: line(1), new_string: line(1) + linky + '\n' }) || {}).context || ''));
const docsIdx = path.join(tmp, 'docs/MEMORY.md');
mk(docsIdx, '');
t('MEMORY.md outside a memory/ folder: ignored', !denied(check({ tool_name: 'Write', tool_input: { file_path: docsIdx, content: 'x'.repeat(30000) }, session_id: 'm2' }), 'memory-index'));

const runSh = path.join(__dirname, 'run.sh');
const run = (mode, input, env) => spawnSync('sh', [runSh, mode], { input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, ...env } });
const viaSh = run('bash', { tool_name: 'Bash', tool_input: { command: 'npm ci' }, cwd: wt });
t('run.sh: blocks through the launcher', viaSh.status === 0 && /"deny"/.test(viaSh.stdout));
const quiet = run('bash', { tool_name: 'Bash', tool_input: { command: 'ls -la' }, cwd: wt });
t('run.sh: unrelated command, no output', quiet.status === 0 && quiet.stdout === '');
const noNode = run('bash', { tool_name: 'Bash', tool_input: { command: 'npm ci' }, cwd: wt }, { PATH: '/usr/bin:/bin', HOME: path.join(tmp, 'nohome') });
t('run.sh: exits 0 whether or not it finds a node', noNode.status === 0);
const broken = spawnSync('sh', [runSh, 'edit'], { input: 'not json', encoding: 'utf8' });
t('run.sh: bad input allows', broken.status === 0 && broken.stdout === '');

fs.rmSync(tmp, { recursive: true, force: true });
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
