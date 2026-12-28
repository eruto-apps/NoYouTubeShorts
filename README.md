# NoYouTubeShorts

YouTube から Shorts への導線を隠し、`/shorts/` の URL を開いたときに通常の YouTube へ戻す Chrome 拡張機能（Manifest V3）です。

- **Chrome ウェブストア**: https://chromewebstore.google.com/detail/noyoutubeshorts/ipekkkbibmepoefllcgmchooojeipgko

## 機能

ポップアップ画面から以下の 5 項目を個別にオン・オフできます（リロード不要で即時反映）。

- Shorts を開いたら通常の YouTube へ戻す（直リンク・サイト内遷移の両方に対応、履歴を置換）
- 左メニュー（モバイル版では下部タブ）の Shorts を隠す
- ホームの Shorts 棚を隠す
- 検索結果の Shorts を隠す
- 関連動画と登録チャンネルの Shorts を隠す

PC 版（`https://www.youtube.com/*`）およびモバイル版（`https://m.youtube.com/*`）で動作します。UI は 7 言語（日本語・英語・簡体字中国語・繁体字中国語・スペイン語・韓国語・ブラジルポルトガル語）に対応しています。

## 権限とプライバシー

- 要求する権限は `storage` のみです（設定値の保存用途）。閲覧履歴を読む `tabs` 権限は使用しません。
- 外部送信・アクセス解析・広告は含まれていません。詳細は [PRIVACY.md](./PRIVACY.md) を参照してください。

## 開発・ビルド

```bash
npm ci
npm run build
npm run zip      # release/NoYouTubeShorts-<version>.zip を生成
npm run verify   # 生成済み ZIP を使った自動動作確認（Playwright 使用）
```

## 不具合報告

YouTube の画面構造変更により Shorts が再表示されるようになった場合は、[Issues](https://github.com/eruto-apps/NoYouTubeShorts/issues) から発生したページ（ホーム・検索・関連動画・登録チャンネル・モバイル）をお知らせください。
