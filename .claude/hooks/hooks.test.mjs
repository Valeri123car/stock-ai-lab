// Testi hookov: node --test .claude/hooks/hooks.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { razlogZavrnitve } from './blokiraj-nevarne-ukaze.mjs';
import { izberiPreverjanje } from './lint-po-urejanju.mjs';

test('nevarni ukazi so zavrnjeni', () => {
  for (const ukaz of [
    'rm -rf node_modules',
    'rm -r -f dist',
    'rm -Rf "mapa s presledkom"',
    'cd frontend && rm -fr dist',
    'sudo rm --recursive --force /',
    'git push --force',
    'git push origin main --force-with-lease',
    'git push -uf origin veja',
    'git push origin +main',
    'git -C backend push -f',
    'git reset --hard origin/main',
    'git clean -fd',
    'Remove-Item -Recurse -Force .\\dist',
    'Remove-Item .\\dist -r -fo',
  ]) {
    assert.ok(razlogZavrnitve(ukaz), ukaz);
  }
});

test('običajni ukazi so dovoljeni', () => {
  for (const ukaz of [
    'rm datoteka.txt',
    'rm -f datoteka.txt',
    'git push -u origin feat/x',
    'git commit -m "docs: opis, zakaj je git push --force prepovedan"',
    "git commit -F - <<'EOF'\nprepovedano:\nrm -rf /\nEOF",
    'git reset HEAD~1',
    'npm run lint',
    'Remove-Item .\\datoteka.txt',
  ]) {
    assert.equal(razlogZavrnitve(ukaz), null, ukaz);
  }
});

test('linter se izbere glede na datoteko', () => {
  const koren = process.cwd();
  assert.deepEqual(izberiPreverjanje('frontend/src/utils/format.ts', koren),
    { vrsta: 'oxlint', pot: 'src/utils/format.ts' });
  assert.deepEqual(izberiPreverjanje('backend/src/main/java/com/example/A.java', koren),
    { vrsta: 'checkstyle', pot: 'com/example/A.java' });
  assert.equal(izberiPreverjanje('README.md', koren), null);
  assert.equal(izberiPreverjanje('frontend/node_modules/x/index.js', koren), null);
});
