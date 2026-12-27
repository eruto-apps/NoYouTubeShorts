# TODO

## Chrome ウェブストアへの公開

- **拡張 ID**: `ipekkkbibmepoefllcgmchooojeipgko`
- **公開 URL（審査通過後）**: `https://chromewebstore.google.com/detail/ipekkkbibmepoefllcgmchooojeipgko`
- **提出済みバージョン**: `0.1.0`（2026-12-27 審査送信済み / ステータス: 審査待ち）

### 完了したもの

- [x] **アイコン** — `assets/icon.svg` を元図に、`node scripts/make-icons.mjs` で
      16/32/48（全面）と 128（推奨 96×96＋16px 透過余白）を `public/icons/` へ書き出し済み
      - YouTube Shorts の公式ロゴは使わず、白塗り縦動画カード＋再生マーク＋斜線の独自図形を使用
- [x] **スクリーンショット・プロモタイル** — `node scripts/make-screenshots.mjs` で
      日本語（`assets/store/`）および英語（`assets/store/en/`）の 1280×800（3 枚）と 440×280（1 枚）を書き出し済み
- [x] **多言語対応（7 言語）** — `en`（デフォルト）・`ja`・`zh_CN`・`zh_TW`・`es`・`ko`・`pt_BR` の `_locales` とストア掲載文（`assets/store/LISTING.md`）、`PRIVACY.md` を整備済み
- [x] **モバイル版（`m.youtube.com`）対応と自動検証・ZIP 生成**
      — `npm run build && npm run zip && npm run verify` で提出用 ZIP 展開テストを含む 27 項目通過済み
- [x] **デベロッパー登録・ストア審査送信** — `v0.1.0` を送信済み（審査待ち）

### 審査通過後にやること

- [ ] **公開後の確認** — 審査合格メールが届いたら、公開設定（自動公開 / 手動公開）を確認し、ストアページ（`https://chromewebstore.google.com/detail/ipekkkbibmepoefllcgmchooojeipgko`）から実際にインストールして動作を確認する
- [ ] **`README.md` へストアリンクを追記** — 公開後に Chrome ウェブストアのインストールリンクを追加する

### 公開後に意識しておくこと

隠す機能は YouTube の内部要素名（`ytd-reel-shelf-renderer`・`grid-shelf-view-model`・`yt-lockup-view-model`・`ytm-shorts-lockup-view-model` 等）に依存します。YouTube 側の変更で効かなくなったら、以下の手順で測ってから修正します。

## 動作確認の再現方法

```bash
npm run build
npm run zip
npm run verify
```

`scripts/verify.mjs` が提出用 ZIP を解凍して Chromium へ読み込み、PC 検索・左メニュー開閉・再生ページ・ポップアップのリアルタイム切替・SPA 遷移および直リンクのリダイレクト・モバイル `m.youtube.com`・7 言語 `_locales` をまとめて検証します。

ログイン状態のホーム棚や登録チャンネルで消し残しが出た場合は、`a[href^="/shorts/"]` の祖先要素を辿ってコンテナ名を確認し、`offsetParent !== null` の件数が 0 になることを確かめます。
