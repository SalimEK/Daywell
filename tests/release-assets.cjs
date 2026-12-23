'use strict';
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createHash } = require('node:crypto');
const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const html = read('index.html');
const worker = read('sw.js');
const build = html.match(/name="praxis-build" content="(\d+)"/)?.[1];
assert.ok(build && worker.includes("const RELEASE = '" + build + "'"), 'build identifier matches offline release');
for (const name of ['app.js', 'styles.css', 'legal.js', 'legal-texts.js']) {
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
const mark = './assets/praxis-circle-mark.svg';
assert.ok(html.includes(mark), 'favicon references the brand mark');
assert.ok(read('app.js').includes(mark), 'Home references the same brand mark');
const touchIcon = './assets/praxis-circle-icon-180.png';
assert.ok(html.includes('rel="apple-touch-icon" sizes="180x180" href="' + touchIcon + '"'), 'iPhone install icon is linked');
assert.deepEqual(manifest.icons.map(x => x.sizes), ['192x192', '512x512']);
for (const url of [mark,touchIcon,...manifest.icons.map(x => x.src)]) {
  assert.ok(worker.includes(url), 'asset is included in the offline shell: ' + url);
  assert.ok(read('.github/workflows/pages.yml').includes(url.slice(2)), 'asset is included in the published artifact: ' + url);
  if (url.endsWith('.png')) {
    const n = Number(url.match(/-(\d+)\.png$/)[1]);
    const bytes = readFileSync(join(__dirname, '..', url));
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
    assert.equal(bytes.readUInt32BE(16), n);
    assert.equal(bytes.readUInt32BE(20), n);
  }
}
assert.ok(worker.includes('./assets/Praxis-Legal-Package.pdf'), 'the legal PDF is cached offline');
assert.ok(read('.github/workflows/pages.yml').includes('assets/Praxis-Legal-Package.pdf'), 'the legal PDF is published');
console.log('PASS: versions, scope and startup content policy match the release');
