# TODO

## Chrome ウェブストアへの公開

### 用意できているもの

- [x] **アイコン** — `assets/icon.svg` を元図に、`node scripts/make-icons.mjs` で
      16/32/48（全面）と 128（推奨 96×96＋16px 透過余白）を `public/icons/` へ書き出し済み
      - YouTube Shorts の公式ロゴは使わず、縦長動画カード＋再生マーク＋斜線の独自図形を使用
- [x] **スクリーンショット・プロモタイル** — `node scripts/make-screenshots.mjs` で
      `assets/store/` に 1280×800（3 枚）と 440×280（1 枚）を書き出し済み（すべて 24-bit PNG・アルファなし）
- [x] **説明文・カテゴリ・単一用途・権限の正当化・プライバシーポリシー**
      — `assets/store/LISTING.md` と `PRIVACY.md` を用意済み
- [x] **モバイル版（`m.youtube.com`）対応と自動検証・ZIP 生成**
      — `npm run build && npm run zip && npm run verify` で提出用 ZIP 展開テストを含む 26 項目通過済み

### 残っている作業（ダッシュボードでの手作業）

- [ ] **デベロッパー登録** — 初回のみ $5 USD、2 段階認証、Non-Trader 宣言、連絡先メール認証
- [ ] **GitHub へ最新コミットをプッシュ** — `PRIVACY.md` の URL が公開状態で開けるようにする
- [ ] **ストアへ申請提出** — `release/NoYouTubeShorts-0.1.0.zip`、`public/icons/icon-128.png`、`assets/store/*.png`、`assets/store/LISTING.md` の各項目を入力して審査提出

### 公開後に意識しておくこと

隠す機能は YouTube の内部要素名（`ytd-reel-shelf-renderer`・`grid-shelf-view-model`・`yt-lockup-view-model`・`ytm-shorts-lockup-view-model` 等）に依存します。YouTube 側の変更で効かなくなったら、以下の手順で測ってから修正します。

## 動作確認の再現方法

```bash
npm run build
npm run zip
npm run verify
```

`scripts/verify.mjs` が提出用 ZIP を解凍して Chromium へ読み込み、PC 検索・左メニュー開閉・再生ページ・ポップアップのリアルタイム切替・SPA 遷移および直リンクのリダイレクト・モバイル `m.youtube.com` をまとめて検証します。

ログイン状態のホーム棚や登録チャンネルで消し残しが出た場合は、`a[href^="/shorts/"]` の祖先要素を辿ってコンテナ名を確認し、`offsetParent !== null` の件数が 0 になることを確かめます。
