# OP-TCG DB

ONE PIECE カードゲームのカード検索・デッキ構築・コレクション管理を、スマホ 1 台で
完結させるための PWA です。ホーム画面に追加するとアプリのように起動でき、
カードデータは端末内に保存されるのでオフラインでも動きます。

**アプリ:** https://tksaai.github.io/OP_TCG_DB/
**使い方:** https://tksaai.github.io/OP_TCG_DB/guide/ （アプリのSettingsからも開けます）

> 非公式の個人開発ツールです。株式会社バンダイとは関係ありません。

## できること

- カード検索（名前・効果テキスト・カード番号）と、色/コスト/パワー/属性/種別/
  レアリティ/ブロック/シリーズなどでの絞り込み
- デッキ構築（リーダー選択 → タップで枚数指定 → 50 枚）、共有 URL・画像・JSON での書き出し
- デッキ別・大会別の対戦記録（相手デッキ、ジャンケン、先攻・後攻、試合結果）
- 作成中または保存済みデッキの5列リスト表示と枚数調整
- デッキ表の画像からのデッキ取り込み（解析は端末内で完結）
- 欲しいカードリスト、所持カード管理、パックの開封記録
- 公式ドン!!カード262種の検索・所持管理（設定で表示、初期値は非表示）
- 任意のGoogle Drive同期（ログインなしでも従来どおり利用可能）
- デッキに対する不足カードの一覧、OPTCGSim形式コピー、共有
- NEW タブ：公式データ収録前の新カード（仮DB）

## リポジトリ構成

| パス | 内容 |
| --- | --- |
| `index.html` / `app.js` / `style.css` | アプリ本体 |
| `eight-pack-leader.js` | 公式一覧に含まれない8パックバトル用ルフィの例外定義 |
| `admin.html` | データ整備用（GitHub token の登録）。通常利用では開きません |
| `furigana-review.html` | カード名の読みを画像とOCR候補でまとめて確認する整備画面 |
| `image-import.js` / `image-import-worker.js` | デッキ画像の解析（Worker で実行） |
| `service-worker.js` | オフライン対応。カードデータ=network-first、シェル=SWR、画像=cache-first |
| `cards.json` | カードデータ（公式サイト由来） |
| `provisional-cards.json` | 仮DB（公式データ収録前の新カード） |
| `series-master.json` | 公式カードリスト準拠の収録弾コード・正式名称 |
| `furigana-master.json` | カード名単位の読みと確認状態 |
| `image-manifest.json` | カード番号 → 画像パスの対応表 |
| `card-features.json` | デッキ画像解析に使う画像特徴量 |
| `card-feature-cache.json` | 変更画像だけ特徴量を再生成するための画像ハッシュ |
| `CardsWebP/` | カード画像（WebP） |

### 画像について

配信・コミットするのは **WebP のみ** です（`CardsWebP/`）。ダウンロードした元画像は
`Cards/` に置かれますが、これは変換のための中間ファイルなのでコミットしません
（`.gitignore` 済み）。元画像を持たない環境でも、`CardsWebP/` からマニフェストを
再生成できます。

## 自動更新

| ワークフロー | 実行時刻 | 内容 |
| --- | --- | --- |
| `sync-new-release.yml` | 3時間ごと（0・3・6・9・12・15・18・21時の00分 JST） | 公式サイトからOP・EB・ST・PRB等の各系列の最新弾と未収録弾を自動検出し、収録弾名・カード・画像・フリガナ辞書・WebP・マニフェスト・特徴量を更新 |
| `sync-provisional-cards.yml` | 3時間ごと（0・3・6・9・12・15・18・21時の20分 JST） | 秋葉原カードショップから仮DBを取得し、フリガナ辞書へ新しい名前を追加 |
| `sync-don-cards.yml` | 手動 | 公式ドン!!カードリストPDFからカード画像と専用IDを同期 |

すべて手動実行（workflow_dispatch）に対応しています。`dry_run` を指定すると
ファイルを書き換えずに確認だけできます。

収録弾名は `series-master.json` を正とし、カード番号の接頭辞から初出商品を決定します。
再録・パラレル画像の配布元は `getInfo` と画像マニフェストに分けて保持するため、
収録弾フィルターでは初出弾と再録先のどちらからも検索できます。

## ローカルでの実行

Service Worker を使うため `file://` では動きません。簡易サーバで開いてください。

```sh
python -m http.server 8000
# → http://localhost:8000/
```

## Google Drive同期の設定

同期はGoogle Drive APIの標準無料枠だけを使用し、利用者が設定画面のボタンを押したときだけ実行します。
API上限に達しても端末内データは残り、カード検索やデッキ編集は継続できます。

1. Google Cloudでプロジェクトを作成し、Google Drive APIを有効にします。
2. 請求先アカウントは紐付けず、有料クォータの増加も申請しません。
3. Google Auth Platformの対象を「外部」にし、公開ステータスを「本番環境」にします。
4. データアクセスには `https://www.googleapis.com/auth/drive.appdata` だけを登録します。
5. Webアプリケーション用OAuthクライアントの承認済みJavaScript生成元に `https://tksaai.github.io` と開発用のlocalhostを登録します。
6. OAuthのアプリ情報には次の公開URLを設定します。

| 項目 | URL |
| --- | --- |
| アプリのホームページ | `https://tksaai.github.io/OP_TCG_DB/guide/` |
| プライバシーポリシー | `https://tksaai.github.io/OP_TCG_DB/privacy/` |
| 利用規約 | `https://tksaai.github.io/OP_TCG_DB/terms/` |

公開ページはログインせず閲覧でき、アプリ内のSettingsからも参照できます。公開ステータスが
「テスト」のままだと、登録済みテストユーザー以外は接続できず、許可も7日で期限切れになります。

7. `index.html` の `google-drive-client-id` メタタグへ公開クライアントIDを設定します。

```html
<meta name="google-drive-client-id" content="000000000000-example.apps.googleusercontent.com">
```

クライアントシークレットは使用せず、リポジトリにも保存しません。権限は
`https://www.googleapis.com/auth/drive.appdata` のみで、同期JSONは利用者のDriveにある
非表示のアプリ専用領域へ保存します。アクセストークンはメモリ内だけに保持し、
Local Storage、IndexedDB、Cookieへ保存しません。

## テスト

```sh
node scripts/test-data-integrity.mjs
```

カードデータと画像マニフェストの整合、画像がすべて WebP を指していること、
ネイティブ `confirm/prompt` を使っていないことなどを確認します。同期ワークフローの
先頭でも実行されます。

## スクリプト

| スクリプト | 内容 |
| --- | --- |
| `sync-new-release.mjs` | 公式収録弾を系列名に依存せず検出する新弾同期一式（カード → 画像 → WebP → マニフェスト → 特徴量） |
| `sync-series-master.mjs` / `normalize-card-series.mjs` | 公式の収録弾名を更新し、カード番号の初出弾へ正規化 |
| `sync-official-cards.mjs` / `sync-official-images.mjs` | 公式サイトからのカード・画像取得 |
| `sync-don-cards.py` | 公式ドン!!カードリストPDFから画像を抽出し、安定した専用IDで同期 |
| `ensure-eight-pack-leader.mjs` | 外部スクレイパー更新後に8パックバトル用ルフィを復元 |
| `ensure-don-cards.mjs` | 外部スクレイパー更新後に保存済み同期情報・画像から欠落したドン!!カードを復元 |
| `sync-akihabara-cards.mjs` / `sync-provisional-images.mjs` | 仮DBの取得 |
| `convert-images-to-webp.py` | WebP 変換（`--prune` で元画像が消えた WebP を掃除） |
| `build-image-manifest.mjs` | `image-manifest.json` の生成 |
| `build-card-features.py` | デッキ画像解析用の特徴量生成（画像ハッシュによる差分更新、`--force`で全件再生成） |
| `update-provisional-image-paths.mjs` | 仮DBの画像参照を WebP に差し替え |

## データ整備（フリガナ）

カード名の読みは `furigana-master.json` で一元管理します。同じ名前のカードへ同じ読みを適用し、
`verified`（確認済み）の項目だけを通常のカード検索へ反映します。定期同期で初めて見つかった名前は
`pending` または `suggested` として追加され、自動確定されません。

1. `admin.html` を開き、token を登録します（必要な権限は Contents の Read and write のみ）
2. `furigana-review.html` で未確認の名前を絞り込みます
3. イベントカードは「画像から候補」で印刷されたルビをOCRし、必要なら手直しします
4. 内容を確認して「この読みで確認済み」を押し、JSON保存またはGitHubへまとめて保存します

OCRは候補作成だけに使用し、誤認識をそのまま検索へ公開しません。カード番号ごとに例外的な読みを
設定する場合は、従来どおり `furigana-overrides.json` を使います。アプリの設定で編集欄を表示し、
カード詳細から保存できます。

token はブラウザの localStorage に保存されます。同一オリジンの JavaScript から
読める状態になるため、共用端末では使わず、有効期限を短くしてください。

## ライセンス / 利用について

このリポジトリのコードは個人利用のために公開しているもので、再利用のための
ライセンスは設定していません（著作権は放棄していません）。カード名・カード画像・
カードテキストの権利は株式会社バンダイに帰属します。
