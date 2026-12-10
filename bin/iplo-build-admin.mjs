#!/usr/bin/env node
// Builds the customer editor (Sveltia CMS) into <site>/public/admin/.
//
// Usage (from a customer site repo): iplo-build-admin [site-dir]
//
// Sveltia is bundled from the pinned npm version (see package.json), so
// /admin loads nothing from a CDN. The editor config comes from
// <site-dir>/cms.config.mjs (default export, built with createConfig from
// @iplo/template/cms/config). The output is generated and git-ignored.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const siteDir = path.resolve(process.argv[2] ?? '.');
const adminRoot = path.resolve(import.meta.dirname, '../admin');
const outDir = path.join(siteDir, 'public/admin');
const configFile = path.join(siteDir, 'cms.config.mjs');

if (!fs.existsSync(configFile)) {
  console.error(`iplo-build-admin: ${configFile} not found`);
  process.exit(1);
}

const { default: config } = await import(pathToFileURL(configFile).href);

// One repo per customer: the repo root is the scope, so there is no root_dir.
if (config?.backend?.root_dir) {
  throw new Error('cms.config.mjs must not set backend.root_dir: the repo is the customer');
}
if (!config?.backend?.repo) {
  throw new Error('cms.config.mjs has no backend.repo');
}

fs.rmSync(outDir, { recursive: true, force: true });

await build({
  configFile: false,
  root: adminRoot,
  base: '/admin/',
  publicDir: false,
  logLevel: 'warn',
  build: {
    outDir,
    emptyOutDir: false,
    modulePreload: { polyfill: false },
    // Keep fonts as files; inlining them as data: URLs would need a wider CSP.
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 4000,
  },
});

// JSON is valid YAML, so no YAML writer is needed.
fs.writeFileSync(path.join(outDir, 'config.yml'), `${JSON.stringify(config, null, 2)}\n`);
console.log(`admin built: ${path.relative(process.cwd(), outDir)}`);
