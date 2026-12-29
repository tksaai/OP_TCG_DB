# OP-TCG DB for iPhone

## Windowsでのインストール

1. GitHubにログインして [Build iPhone IPA](https://github.com/tksaai/OP_TCG_DB/actions/workflows/ios-ipa.yml) の成功した実行を開きます。ブランチとコミットを確認してください。
2. Artifacts の OP-TCG-DB-unsigned をダウンロードし、外側のZIPだけを展開します。成果物の保存期間は7日です。
3. Windowsで [Sideloadly](https://sideloadly.io/) を起動し、USB接続して信頼したiPhoneを選択します。OP-TCG-DB-unsigned.ipa をドラッグしてApple Accountを入力し、Start を押します。Appleの認証情報をGitHubに登録する必要はありません。
4. iPhoneに確認が表示された場合は「設定 → 一般 → VPNとデバイス管理」で自分の開発者アカウントを信頼します。iOS 16以降では「設定 → プライバシーとセキュリティ → デベロッパモード」も有効にします。

無料アカウントでの署名は通常7日ごとに更新が必要です。IPAをWindowsに保存しておけば、同じ版の再署名でビルドをやり直す必要はありません。更新前にSettingsからバックアップを保存し、同じApple Accountとアプリ識別子を使ってください。

## 自動ビルドの仕組み

ios/unsigned-ipa と main へのアプリ変更のpushで実行します。カードデータや画像だけの定期更新は対象外です。IPAにはビルド対象コミットのカード情報が入ります。専用ブランチだけで運用する間はmainの変更をそのブランチにも取り込んでください。ワークフローが既定ブランチに入ると Actions の Run workflow からもビルドできます。GitHub Actionsの成果物はリポジトリの読み取り権限を持つユーザーが取得できます。

リポジトリのWebアプリをCapacitor 8で包むiOS 15以降向けの個人用プロジェクトです。

## Macでのビルド

1. 下記の開発手順で npm run build まで実行し、 Mac の Xcode 26 以降で ios/App/App.xcodeproj を開きます。初回はSwift Package Managerのパッケージ取得にネットワークが必要です。
2. App スキームと iPhone シミュレータを選び、Run で起動します。
3. 実機の場合は Signing & Capabilities で自身の Team と使用可能な Bundle Identifier を設定し、接続したiPhoneを選択して Run します。識別子の初期値は com.tksaai.optcgdb です。変更時は capacitor.config.json とXcode側を合わせてください。



## リポジトリで開発する場合

カード画像を含むチェックアウトと Node.js 22 以降を使います。リポジトリのルートから以下を実行してください。

    cd iphone
    npm ci
    npm run build
    npm test
    npm run open

カードの更新時は最新のリポジトリで再度ビルドしてください。bundle.mjs は親フォルダのファイルから www を生成し、cap sync ios が Xcode の public フォルダへコピーします。元のWeb版は変更しません。生成先の直接編集は再ビルドで失われます。

## 確認事項

- オフラインで使えるようカードDB・画像・idbを内蔵します。ブラウザの保存領域やGoogle Drive同期は共有しません。Web版からの移行にはデッキ共有URLと所持カードJSONを使えます。設定のバックアップはiOS版の端末間で使えます。復元は既存データを置き換えます。
- Web版の管理者向け編集と自動更新は対象外です。外部の詳細解析とリンク先には通信が必要です。
- Linuxで確認したのはパッケージ生成とブラウザ上の操作です。初回の実機確認では機内モードでの起動、デッキ保存後の再起動、画像取り込み、ファイルへの書き出しと復元を確認してください。重要なデータを入れる前に別途バックアップを残してください。
- 非公式の個人用ツールです。カードの画像・名称・テキストの権利は各権利者に帰属します。配布に必要な許諾やストア審査は確認していません。
