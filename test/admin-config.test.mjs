import assert from 'node:assert/strict';
import test from 'node:test';
import { createConfig } from '@iplo/template/cms/config';

const base = { title: 'Kunde', repo: 'iplodk/site-kunde' };

function allPaths(config) {
  const paths = [config.media_folder];
  for (const collection of config.collections) {
    for (const file of collection.files ?? []) paths.push(file.file);
  }
  return paths;
}

test('config is scoped to the repo: no root_dir, only src/data and public/uploads', () => {
  const config = createConfig(base);
  assert.equal(config.backend.repo, 'iplodk/site-kunde');
  assert.equal(config.backend.root_dir, undefined);
  assert.equal(config.media_folder, 'public/uploads');
  for (const p of allPaths(config)) {
    assert.ok(!p.startsWith('/'), `${p} must be relative to the repo root`);
    assert.ok(!p.split('/').includes('..'), `${p} must not use ..`);
    assert.ok(p.startsWith('src/data/') || p.startsWith('public/uploads'), `${p} is outside the allowed folders`);
  }
});

test('groups default to Besked, Åbningstider, Menukort', () => {
  const labels = createConfig(base).collections.map((c) => c.label);
  assert.deepEqual(labels, ['Besked / banner', 'Åbningstider', 'Menukort']);
});

test('sections and menu wording are configurable', () => {
  const config = createConfig({
    ...base,
    sections: ['banner', 'menu'],
    menu: { label: 'Priser', duration: true },
  });
  assert.deepEqual(
    config.collections.map((c) => c.label),
    ['Besked / banner', 'Priser'],
  );
  const itemFields = config.collections[1].files[0].fields[0].fields.find((f) => f.name === 'items').fields;
  assert.ok(itemFields.some((f) => f.name === 'duration'));
  const plain = createConfig(base).collections[2].files[0].fields[0].fields.find((f) => f.name === 'items').fields;
  assert.ok(!plain.some((f) => f.name === 'duration'));
  assert.throws(() => createConfig({ ...base, sections: [] }));
  assert.throws(() => createConfig({ ...base, sections: ['dashboard'] }));
});

test('rejects bad input', () => {
  assert.throws(() => createConfig({ ...base, repo: 'not a repo' }));
  assert.throws(() => createConfig({ ...base, repo: undefined }));
  assert.throws(() => createConfig({ ...base, title: '' }));
  assert.throws(() => createConfig({ ...base, authBaseUrl: 'http://worker.example' }));
  assert.throws(() => createConfig({ ...base, authBaseUrl: 'https://worker.example/path' }));
});

test('auth worker and editorial workflow are opt-in', () => {
  const plain = createConfig(base);
  assert.equal(plain.backend.base_url, undefined);
  assert.equal(plain.publish_mode, undefined);

  const oauth = createConfig({ ...base, authBaseUrl: 'https://auth.example.workers.dev' });
  assert.equal(oauth.backend.base_url, 'https://auth.example.workers.dev');
  assert.equal(oauth.backend.auth_type, undefined);

  const additions = createConfig({
    ...base,
    authBaseUrl: 'https://add.example.workers.dev',
    authType: 'additions',
    editorialWorkflow: true,
  });
  assert.equal(additions.backend.auth_type, 'additions');
  assert.equal(additions.publish_mode, 'editorial_workflow');
});
