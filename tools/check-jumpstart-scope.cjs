// Review a proposed merge, including file contents, deletion, mode and path
// changes. No checkout, branch change, fetch, commit or merge is performed.
'use strict';
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const git = (...args) => execFileSync('git', args, { cwd: path.resolve(__dirname, '..'), encoding: 'utf8' }).trimEnd();
const [base = 'upstream/main', proposed = 'HEAD'] = process.argv.slice(2);
const revision = ref => git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}');
const allowed = [
  /^(?:jumpstart|duel)\.html$/,
  /^JUMPSTART(?:-TESTING)?\.md$/,
  /^docs\/JUMPSTART-[A-Z0-9.-]+\.md$/,
  /^docs\/screenshots\/jumpstart-[a-z0-9-]+\.(?:jpg|webp)$/,
  /^css\/(?:jumpstart(?:-[a-z-]+)?|duel)\.css$/,
  /^js\/(?:(?:jumpstart|duel)-[a-z-]+|learn-hand|teaching-packs)\.js$/,
  /^tests\/(?:jumpstart-scryfall-stub|test_(?:(?:jumpstart|duel)_[a-z_]+|learn_hand|teaching_packs))\.cjs$/,
  /^tools\/(?:build-jumpstart-index|check-jumpstart-scope|compare-duels)\.cjs$/
];
function tree(id) {
  return new Map(git('ls-tree', '-rz', id).split('\0').filter(Boolean).map(entry => {
    const tab = entry.indexOf('\t');
    return [entry.slice(tab + 1), entry.slice(0,tab)];
  }));
}
try {
  const original = revision(base), candidate = revision(proposed);
  // Compare to the *result* of a merge so upstream-only updates are preserved.
  const result = git('merge-tree', '--write-tree', original, candidate);
  const before = tree(original), after = tree(result);
  const violations = [];
  for (const [name, object] of before) {
    if (after.get(name) !== object) violations.push('Original file changed or missing: ' + name);
  }
  const additions = [...after.keys()].filter(name => !before.has(name));
  for (const name of additions) {
    if (!allowed.some(pattern => pattern.test(name)) || !after.get(name).startsWith('100644 blob '))
      violations.push('Unexpected addition: ' + name);
  }
  if (!additions.includes('jumpstart.html')) violations.push('Missing new Jumpstart entry point');
  if (violations.length) throw new Error(violations.join('\n'));
  console.log(`PASS ${original} + ${candidate}\n${before.size} original files identical, ${additions.length} Jumpstart additions, 0 modified or removed`);
  console.log('Merge tree', result);
} catch (e) {
  console.error('Scope check failed. Verify the base and candidate commits and check for conflicts.\n' + e.message);
  process.exitCode = 1;
}
