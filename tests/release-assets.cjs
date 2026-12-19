'use strict';
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createHash } = require('node:crypto');
const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const html = read('index.html');
const worker = read('sw.js');
for (const name of ['app.js', 'styles.css']) {
  const tag = html.match(new RegExp('(\\./' + name.replace('.', '\\.') + '\\?v=\\d+)'))?.[1];
  assert.ok(tag, name + ' is versioned in the app shell');
  assert.ok(worker.includes("'" + tag + "'"), name + ' matches worker asset version');
}
const inline = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(inline, 'startup diagnostic exists');
const hash = createHash('sha256').update(inline).digest('base64');
assert.ok(html.includes("'sha256-" + hash + "'"), 'startup diagnostic matches CSP hash');
const manifest = JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.scope, './');
assert.equal(manifest.start_url, './');
assert.equal(manifest.name, 'Praxis');
const font = './assets/praxis-wordmark.ttf';
assert.ok(read('styles.css').includes(font), 'local wordmark is declared');
assert.ok(worker.includes(font), 'local wordmark is cached for offline use');
assert.ok(read('.github/workflows/pages.yml').includes(font.slice(2)), 'local wordmark is included in the published artifact');
console.log('PASS: versions, scope and startup content policy match the release');
