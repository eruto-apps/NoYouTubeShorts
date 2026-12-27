# プライバシーポリシー / Privacy Policy

最終更新日: 2026-12-27

## 日本語

NoYouTubeShorts（以下「本拡張機能」）は、ユーザーの個人情報や閲覧履歴を収集・保存・外部送信しません。

### 扱うデータと保存先
- 本拡張機能が保存するデータは、ポップアップ画面で設定した 5 つのオン・オフ状態のみです。
- 設定値は Chrome の `chrome.storage.sync` に保存され、同じ Google アカウントで同期しているブラウザ間で設定を引き継ぐためだけに使われます。
- 開発者が管理するサーバーや第三者サービスへデータを送信することはありません。アクセス解析ツールや広告も組み込んでいません。

### 権限と動作範囲
- `storage` 権限: 上記 5 つの設定値を読み書きするためだけに使用します。
- 動作対象サイト: `https://www.youtube.com/*` および `https://m.youtube.com/*` のみで動作します。他のウェブサイトでは動作せず、閲覧履歴を取得する権限（`tabs` 等）も要求しません。

### お問い合わせ
本拡張機能に関するご質問・不具合報告は [GitHub Issues](https://github.com/eruto-apps/NoYouTubeShorts/issues) までお知らせください。

---

## English

NoYouTubeShorts does not collect, store on external servers, sell, or share any personal information or browsing history.

### Data Storage
- The extension only stores the five boolean toggle settings chosen in its popup UI.
- These preferences are saved via Chrome's `chrome.storage.sync` solely to remember your switches across your signed-in Chrome browsers.
- No data is transmitted to the developer or any third party. There are no analytics, trackers, or ads.

### Permissions and Scope
- `storage`: Used exclusively to read and write the five toggle settings.
- Site access: Runs only on `https://www.youtube.com/*` and `https://m.youtube.com/*` to apply hiding CSS and redirect `/shorts/` URLs. It does not request `tabs` or access any other websites.

### Contact
For questions or bug reports, please open an issue at [GitHub Issues](https://github.com/eruto-apps/NoYouTubeShorts/issues).
