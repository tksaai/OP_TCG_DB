import { cpSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const source = file => read('../' + file);
const write = (file, data) => writeFileSync('www/' + file, data);
function edit(text, pattern, replacement) {
    const next = text.replace(pattern, () => replacement);
    assert.notEqual(text, next, 'Check upstream changes at ' + pattern);
    return next;
}
assert(existsSync('../CardsWebP/OP01'), 'Use a checkout including CardsWebP');
rmSync('www', { force: true, recursive: true });
mkdirSync('www');
const assets = [
    'CardsWebP','icons','guide','legal','terms','privacy','style.css','manifest.json',
    'cards.json','series-master.json','provisional-cards.json','image-manifest.json',
    'furigana-master.json','furigana-overrides.json','block-icon-overrides.json',
    'card-features.json','image-import-worker.js'
];
let html = source('index.html').replace('OP-TCG DB PWA', 'OP-TCG DB');
html = edit(html, 'https://cdn.jsdelivr.net/npm/idb@8/build/umd.js', 'idb.js');
html = edit(html, /<script src="google-drive-sync.js[^>]*><\/script>/, '<script src="share.js" defer></script>');
html = edit(html, /<meta name="google-drive-client-id"[^>]*>/, '');
html = edit(html, /<legend>複数端末同期（任意）<\/legend>[\s\S]*?<\/fieldset>/, `
<legend>バックアップ</legend>
<div class="setting-item">
<p>デッキ・対戦記録・所持カード・開封記録・欲しいカードと表示設定をファイルに保存できます。復元すると、現在のデータが置き換わります。</p>
<div class="settings-actions">
<button type="button" class="modal-btn modal-btn-primary" id="backup">ファイルに保存</button>
<button type="button" class="modal-btn" id="restore">ファイルから復元</button>
<input type="file" hidden accept=".json,application/json" id="restore-file">
</div></div></fieldset>`);
html = edit(html, /<legend>キャッシュ管理<\/legend>[\s\S]*?<p>データベースと画像キャッシュをすべて削除し、アプリを初期状態に戻します。<\/p>/,
    '<legend>端末内のデータ</legend><div class="setting-item"><p>カードと画像はアプリに内蔵されています。全データ削除でデッキや所持記録などの個人データを消去します。</p>');
html = edit(html, /<label class="settings-toggle-label">\s*<input id="furigana-editor-toggle"[\s\S]*?<\/label>/, '');
html = edit(html, /<p>フリガナの修正.*?<\/p>/, '');
html = html.replace(/href="(guide|terms|privacy)\/"/g, 'href="$1/index.html"');
for (const [,file] of html.matchAll(/<script src="([\w.-]+\.js)\?/g)) {
    if (!['app.js','proxy-print.js'].includes(file)) assets.push(file);
}
for (const file of assets) cpSync('../'+file,'www/'+file,{recursive:true});
cpSync('node_modules/idb/build/umd.js', 'www/idb.js');
cpSync('node_modules/idb/LICENSE', 'www/idb-LICENSE.txt');
cpSync('share.js','www/share.js');
write('index.html',html);

let app = source('app.js');
app = edit(app, 'registerServiceWorker();', 'setupLocalFiles();');
app = edit(app, 'function downloadBlob(blob, filename) {', read('local.js') +
    '\nfunction downloadBlob(blob, filename) {\n        if (window.shareExport) return window.shareExport(blob, filename);');
app = edit(app, 'const url = new URL(window.location.href);', "const url = new URL('https://tksaai.github.io/OP_TCG_DB/');");
app = edit(app, 'dom.cacheAllImagesBtn.addEventListener', 'dom.cacheAllImagesBtn?.addEventListener');
app = edit(app, /const cacheNames = await caches.keys\(\);[\s\S]*?localStorage.clear\(\);/, 'localStorage.clear();');
app = app.replaceAll('Google Driveから復元', 'ファイルから復元').replaceAll('Driveから復元', 'ファイルから復元')
    .replaceAll('Driveのデータ（','ファイルのデータ（');
write('app.js',app);
write('proxy-print.js',edit(source('proxy-print.js'), 'function downloadFile(file) {',
    'function downloadFile(file) {\n        if (window.shareExport) return window.shareExport(file, file.name);'));

// Keep the in-app guide consistent with the bundled data and local backups.
let guide = source('guide/index.html')
    .replace(/<div class="guide-actions">[\s\S]*?<\/div>/, '')
    .replace('更新・任意同期', 'バックアップ').replace('PWA・更新', 'カード更新')
    .replace('複数端末同期', '機種変更')
    .replace(/<section class="page-section" id="pwa">[\s\S]*?id="sync">[\s\S]*?<\/section>/, `
<section class="page-section" id="pwa">
  <h2>カードの更新</h2>
  <p>カードデータと画像はアプリに含まれます。新しいカードを取り込むには、更新されたアプリを同じ端末に上書きインストールしてください。削除する前に必ずバックアップを取ってください。</p>
</section>
<section class="page-section" id="sync">
  <h2>機種変更とバックアップ</h2>
  <ol>
    <li>Settingsで「ファイルに保存」を押し、共有メニューから「ファイルに保存」を選びます。</li>
    <li>保存したJSONを新しい端末へ移し、Settingsの「ファイルから復元」で選びます。</li>
    <li>保存日時と件数を確認してください。「置き換える」を押すと端末内のデッキ・所持カード・開封記録・欲しいカードと表示設定を復元します。</li>
  </ol>
  <p>Web版とは保存場所が別です。Web版からはデッキ共有URLや所持カードのJSONを利用できます。</p>
</section>`)
    .replace('通信状態を確認し、Settingsの「キャッシュを更新」を実行してから再起動します。', 'アプリに収録されたカードのみ表示されます。')
    .replaceAll('PWA','アプリ').replace('ホーム画面版','アプリ')
    .replace(/<details open><summary>保存データを別端末へ移したい.*$/m,'')
    .replace(/<details open><summary>Google Driveへ接続.*$/m,'');
for (const page of ['guide','terms','privacy']) {
    const file = page + '/index.html';
    write(file,(page === 'guide' ? guide : source(file)).replace(/href="\.\.\/(guide|terms|privacy)\/"/g,'href="../$1/index.html"'));
}
