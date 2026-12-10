import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const skeleton = new URL('../site-skeleton/', import.meta.url);
const read = (file) => fs.readFileSync(new URL(file, skeleton), 'utf8');

test('skeleton has every file a new customer repo needs', () => {
  for (const file of [
    'package.json',
    'astro.config.mjs',
    'cms.config.mjs',
    'tsconfig.json',
    '.gitignore',
    '.github/CODEOWNERS',
    '.github/workflows/ci.yml',
    'public/_headers',
    'public/robots.txt',
    'src/data/editable.ts',
    'src/pages/index.astro',
    'test/site.test.mjs',
    'docs/sikkerhed.md',
    'docs/cms.md',
    'AGENTS.md',
    'CLAUDE.md',
    'README.md',
  ]) {
    assert.ok(fs.existsSync(new URL(file, skeleton)), `${file} missing in site-skeleton`);
  }
});

test('skeleton pins the template to a tag of the current version over https', () => {
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const dep = JSON.parse(read('package.json')).dependencies['@iplo/template'];
  assert.equal(dep, `git+https://github.com/iplodk/iplo-template.git#v${pkg.version}`);
});

test('skeleton /admin CSP is strict and /admin is noindex', () => {
  const headers = read('public/_headers');
  const adminBlock = headers.slice(headers.indexOf('/admin\n'));
  const csp = /Content-Security-Policy: (.+)/.exec(adminBlock)?.[1] ?? '';
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /script-src 'self' 'wasm-unsafe-eval';/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.doesNotMatch(csp, /unpkg|jsdelivr|cdn/);
  assert.match(adminBlock, /X-Robots-Tag: noindex, nofollow/);
  assert.match(read('public/robots.txt'), /Disallow: \/admin\//);
});

test('skeleton CI fails clearly without TEMPLATE_READ_TOKEN and never writes the token to disk', () => {
  const ci = read('.github/workflows/ci.yml');
  assert.match(ci, /TEMPLATE_READ_TOKEN mangler/);
  assert.match(ci, /GIT_CONFIG_KEY_0/);
  assert.doesNotMatch(ci, /git config --global/);
});
