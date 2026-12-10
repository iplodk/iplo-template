import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { parseAnnouncement, parseMenu, parseOpeningHours } from '@iplo/template/cms';
import config from '../cms.config.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => fs.readFileSync(new URL(file, root), 'utf8');
const readJson = (file) => JSON.parse(read(file));

test('the JSON files the customer edits are valid', () => {
  parseAnnouncement(readJson('src/data/announcement.json'));
  parseOpeningHours(readJson('src/data/opening-hours.json'));
  parseMenu(readJson('src/data/menu.json'));
});

test('editor config points at this customer repo and only at files that exist', () => {
  assert.match(config.backend.repo, /^iplodk\/site-[a-z0-9-]+$/);
  assert.equal(config.backend.root_dir, undefined, 'the repo is the customer, so there is no root_dir');
  for (const collection of config.collections) {
    for (const file of collection.files) {
      assert.ok(file.file.startsWith('src/data/'), `${file.file} is outside src/data/`);
      assert.ok(fs.existsSync(new URL(file.file, root)), `${file.file} does not exist`);
    }
  }
  assert.equal(config.media_folder, 'public/uploads');
});

test('/admin has a strict CSP, noindex and no third-party scripts', () => {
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

test('the lockfile has no token and pins the template to a commit', () => {
  const lock = read('package-lock.json');
  assert.doesNotMatch(lock, /x-access-token|github_pat_|ghp_|gho_|ghs_|https?:\/\/[^/\s"]*:[^/\s"]*@/);
  // npm normalises the resolved URL to git+ssh://git@github.com/...; npm ci still fetches over https.
  assert.match(lock, /git\+(https|ssh):\/\/(git@)?github\.com\/iplodk\/iplo-template\.git#[0-9a-f]{40}/);
});

test('the template is pinned to a tag, not a branch', () => {
  const dep = readJson('package.json').dependencies['@iplo/template'];
  assert.match(dep, /^git\+https:\/\/github\.com\/iplodk\/iplo-template\.git#v\d+\.\d+\.\d+$/);
});
