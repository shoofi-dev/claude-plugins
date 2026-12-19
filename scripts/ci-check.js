#!/usr/bin/env node
'use strict';

/**
 * What breaks an agent silently, checked on every PR (no dependencies):
 *   - a JSON file that does not parse (plugin.json, marketplace.json, assert files);
 *   - an agent file without `name` / `description` frontmatter, or a duplicate name;
 *   - a `context/….md` path an agent or skill reads that does not exist in its plugin;
 *   - a marketplace entry whose source folder or plugin.json is missing;
 *   - a marketing operator doc that drifts from the brand book (see "The marketing hierarchy" below).
 *
 * Shoofi HQ runs these agents by name (shoofi-server services/hq/agents.js); a
 * broken one answers "not available" at 07:20 instead of failing here.
 *
 *   node scripts/ci-check.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const problems = [];
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  if (e.name === '.git' || e.name === 'node_modules') return [];
  const p = path.join(dir, e.name);
  return e.isDirectory() ? walk(p) : [p];
});
const rel = (p) => path.relative(ROOT, p);
const files = walk(ROOT);

for (const f of files.filter((x) => x.endsWith('.json'))) {
  try { JSON.parse(fs.readFileSync(f, 'utf8')); } catch (err) { problems.push(`${rel(f)}: not valid JSON (${err.message})`); }
}

const market = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin', 'marketplace.json'), 'utf8'));
for (const p of market.plugins || []) {
  const dir = path.join(ROOT, p.source);
  if (!fs.existsSync(dir)) { problems.push(`marketplace: ${p.name} → ${p.source} does not exist`); continue; }
  if (!fs.existsSync(path.join(dir, '.claude-plugin', 'plugin.json'))) problems.push(`${p.source}: no .claude-plugin/plugin.json`);

  const names = new Map();
  const readers = files.filter((f) => f.startsWith(dir + path.sep) && (/[\\/]agents[\\/][^\\/]+\.md$/.test(f) || /[\\/]SKILL\.md$/.test(f)));
  for (const f of readers) {
    const text = fs.readFileSync(f, 'utf8');
    if (/[\\/]agents[\\/]/.test(f)) {
      const fm = /^---\n([\s\S]*?)\n---/.exec(text);
      const name = fm && /^name:\s*(\S+)/m.exec(fm[1]);
      if (!fm || !name || !/^description:/m.test(fm[1])) problems.push(`${rel(f)}: frontmatter needs name and description`);
      else if (names.has(name[1])) problems.push(`${rel(f)}: agent name "${name[1]}" also in ${names.get(name[1])}`);
      else names.set(name[1], rel(f));
    }
    // Plugin-relative (`${CLAUDE_PLUGIN_ROOT}/context/…`) or bare (`context/…`);
    // not a path inside another repo (`docs/context/…`).
    for (const m of text.matchAll(/(?:\$\{CLAUDE_PLUGIN_ROOT\}\/|(?<![\w/.-]))(context\/[A-Za-z0-9_./-]+\.md)/g)) {
      if (!fs.existsSync(path.join(dir, m[1]))) problems.push(`${rel(f)}: reads ${m[1]}, which is not in ${p.source}`);
    }
  }
}

/*
 * The marketing hierarchy and the brand book (Phase 7, 2026-12-19). shoofi-server's
 * services/marketing/brand-book.md is the ONE source of the marketing rules; the marketing
 * operators LINK to it. Before this check each CORE carried its own copy of the goal, the CTA and
 * the AI label, and the copies drifted (the CMO still said "grow followers" after the owner made
 * orders the goal; "the two presenters" outlived the friends and the family; the people look's
 * font was called Tajawal after it changed). So:
 *   - every marketing operator's CORE carries the SAME «The marketing hierarchy» block;
 *   - that block links the brand book's goal, CTA and AI-label sections;
 *   - in a CORE, a line that names the goal, the CTA or the AI label links its section;
 *   - no marketing doc words again a rule the book owns (RESTATED below).
 */
const OPS = path.join(ROOT, 'plugins', 'shoofi-operators');
const MARKETING_COREs = ['marketing-manager', 'social-marketing', 'packages-manager', 'creative-director', 'competitive-intel']
  .map((id) => path.join(OPS, 'context', id, 'CORE.md'));
const BOOK = 'https://github.com/shoofi-dev/shoofi-server/blob/main/services/marketing/brand-book.md';
const MUST_LINK = { goal: `${BOOK}#the-goal`, cta: `${BOOK}#call-to-action`, 'AI label': `${BOOK}#the-ai-label` };
const BLOCK_RE = /<!-- marketing-hierarchy:start[^>]*-->[\s\S]*?<!-- marketing-hierarchy:end -->/;
// A line of a CORE that names one of these must link the brand book (any of its sections).
const MENTIONS = [
  ['goal', /\bthe goal\b|\bcompany's goal\b/i],
  ['cta', /\bCTA\b|\b[Cc]all to action\b/],
  ['AI label', /\bAI (?:info|label)\b/i],
];
// The book's rules, worded again (or an old version of them): never in a marketing doc.
const RESTATED = [
  ['goal', /orders first|followers are the means|the goal is (?:orders|followers)|\b(?:grow|gain|growing|gaining) (?:our |the |more |its )?(?:two )?(?:pages? )?followers/i],
  ['cta', /never\W{0,3}order now|«?اطلب(?:وا)? (?:الآن|هسّا)/i],
  ['AI label', /no AI label|AI (?:info|label)[^.|]*(?:for now|not sent)|(?:does not|doesn't|never) send[^.|]*AI (?:info|label)/i],
  ['people', /\btwo presenters\b/i],
  ['fonts', /Baloo|IBM Plex|Tajawal/],
  ['dish rule', /THAT dish, copied|nothing added, nothing missing/],
  ['offer on the picture', /caption the offer|an offer drawn on the picture loses/i],
];
const marketingDocs = [
  ...MARKETING_COREs,
  path.join(OPS, 'context', 'social-marketing', 'PLAYBOOK.md'),
  ...['marketing-manager', 'social-marketing', 'packages-manager', 'creative-director', 'competitive-intel'].map((id) => path.join(OPS, 'agents', `${id}.md`)),
];
let canonical = null;
for (const f of MARKETING_COREs) {
  if (!fs.existsSync(f)) { problems.push(`${rel(f)}: missing (a marketing operator's CORE)`); continue; }
  const text = fs.readFileSync(f, 'utf8');
  const block = BLOCK_RE.exec(text);
  if (!block) { problems.push(`${rel(f)}: no «The marketing hierarchy» block (<!-- marketing-hierarchy:start --> … end)`); continue; }
  if (canonical === null) canonical = { text: block[0], file: rel(f) };
  else if (block[0] !== canonical.text) problems.push(`${rel(f)}: «The marketing hierarchy» block differs from ${canonical.file} — keep it word for word the same`);
  for (const [topic, url] of Object.entries(MUST_LINK)) if (!block[0].includes(url)) problems.push(`${rel(f)}: the hierarchy block must link the brand book's ${topic} (${url})`);
  text.split('\n').forEach((line, i) => {
    for (const [topic, re] of MENTIONS) {
      if (re.test(line) && !line.includes(BOOK)) problems.push(`${rel(f)}:${i + 1}: names the ${topic} without linking the brand book (${MUST_LINK[topic]}) — link it, don't restate it`);
    }
  });
}
for (const f of marketingDocs.filter((x) => fs.existsSync(x))) {
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    for (const [topic, re] of RESTATED) if (re.test(line)) problems.push(`${rel(f)}:${i + 1}: restates the brand book's ${topic} rule ("${(re.exec(line) || [''])[0]}") — link the book's section instead`);
  });
}

if (problems.length) {
  console.log(`ci-check: ${problems.length} problem(s)\n${problems.map((p) => `  ✗ ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`ci-check: ok (${files.filter((x) => x.endsWith('.json')).length} JSON files, ${(market.plugins || []).length} plugins)`);
