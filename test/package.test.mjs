import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { execFileSync } from 'node:child_process';

const root = new URL('..', import.meta.url);
const pkg = JSON.parse(fs.readFileSync(new URL('package.json', root), 'utf8'));

test('Sveltia and Vite are pinned exactly (no ^ or ~)', () => {
  assert.match(pkg.dependencies['@sveltia/cms'], /^\d+\.\d+\.\d+$/);
  assert.match(pkg.dependencies.vite, /^\d+\.\d+\.\d+$/);
});

test('every export and the bin point at a file that exists', () => {
  const targets = [];
  const collect = (value) => {
    if (typeof value === 'string') targets.push(value);
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  };
  collect(pkg.exports);
  collect(pkg.bin);
  for (const target of targets) {
    // Patterns such as ./layouts/* point at a directory; check its parent.
    const concrete = target.replace(/\*.*$/, '');
    assert.ok(fs.existsSync(new URL(concrete, root)), `${target} does not exist`);
  }
});

test('the git-installable package contains everything a site needs', () => {
  const out = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
    cwd: root,
    encoding: 'utf8',
  });
  const files = new Set(JSON.parse(out)[0].files.map((f) => f.path));
  for (const needed of [
    'package.json',
    'bin/iplo-build-admin.mjs',
    'admin/index.html',
    'admin/main.js',
    'src/astro-integration.mjs',
    'src/cms/content.js',
    'src/cms/content.d.ts',
    'src/cms/admin-config.mjs',
    'src/layouts/BaseLayout.astro',
    'src/styles/base.css',
    'src/types/site.ts',
  ]) {
    assert.ok(files.has(needed), `${needed} is missing from the package`);
  }
  assert.ok(![...files].some((f) => f.startsWith('demo/') || f.startsWith('test/')), 'demo/test must not ship');
});
