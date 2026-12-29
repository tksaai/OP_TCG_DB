import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
const web = 'ios/App/App/public/';
const read = path => readFileSync(web + path, 'utf8');
test('The iOS bundle loads its own scripts, DB and card images', () => {
  const html = read('index.html');
  for (const [, src] of html.matchAll(/<script src="([^"?]+)/g)) {
    new vm.Script(read(src), { filename: src });
  }
  assert(!html.includes('google-drive-client-id'));
  assert(html.includes('id="backup"'));
  assert(!read('app.js').includes('registerServiceWorker();'));
  const manifest = JSON.parse(read('image-manifest.json'));
  const cards = JSON.parse(read('cards.json'));
  assert.equal(cards.length, manifest.totalCards);
  const images = Object.values(manifest.cards).flat();
  assert.equal(images.length, manifest.totalImages);
  const absent = images.filter(img => !existsSync(web + img.path));
  assert.deepEqual(absent.slice(0,3), []);
});
test('iOS shares an exported file and clears the temporary copy', async () => {
  const calls = [];
  const Filesystem = {
    writeFile: async opts => {calls.push(opts);return {uri:'file:///temp/deck.json'};},
    rmdir: async opts => calls.push(opts)
  };
  const Share = {share: async opts => calls.push(opts)};
  const window = {Capacitor:{getPlatform: () => 'ios', Plugins:{Filesystem,Share}}};
  class FileReader { readAsDataURL(){this.result='data:application/json;base64,e30=';this.onload();} }
  vm.runInNewContext(read('share.js'), {window,FileReader});
  await window.shareExport(new Blob(['{}']),'deck.json');
  assert.equal(calls[0].data,'e30=');
  assert.equal(calls[1].files[0],'file:///temp/deck.json');
  assert.equal(calls[2].path + '/deck.json', calls[0].path);
});
