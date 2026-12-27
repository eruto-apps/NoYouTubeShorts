# Chrome ウェブストア 掲載文

ダッシュボードの入力欄にそのまま貼れる形で置いてあります。
編集したときは文字数上限（アイテム名 75 文字、概要 132 文字、詳細 16,000 文字）を超えないか確認してください。

## アイテム名（上限 75 文字）

```
NoYouTubeShorts
```

## 概要 / Summary（上限 132 文字）

```
YouTube から Shorts への導線を隠し、Shorts を開いても通常の YouTube へ戻します。隠す場所は項目ごとにオンオフできます。
```

英語版:

```
Hides Shorts from YouTube and sends Shorts URLs back to the normal site. Every part can be switched on or off individually.
```

## 詳細な説明（上限 16,000 文字）

```
YouTube から Shorts を見えなくする非公式の拡張機能です。

■ できること

・左メニュー（モバイル版では下部タブ）の「ショート」を隠す
・ホームの Shorts 棚を隠す
・検索結果の Shorts を隠す
・関連動画と登録チャンネルの Shorts を隠す
・Shorts を開いたら通常の YouTube へ戻す

5 つとも独立してオンオフできます。ツールバーのアイコンから切り替えると、
開いている YouTube のタブにすぐ反映されます。再読み込みは要りません。
PC 版（www.youtube.com）とモバイル版（m.youtube.com）に対応しています。

■ 求める権限は「storage」だけです

設定値の保存にしか使いません。閲覧履歴を読む tabs 権限は求めないため、
インストール時に「閲覧履歴の読み取り」の警告は出ません
（動作対象である YouTube のページ読み込み権限のみ必要です）。

■ 集めるデータはありません

設定値は Chrome の同期ストレージ（chrome.storage.sync）に保存されるだけで、
開発者サーバーや第三者へ送信することはありません。
解析ツールも広告も入っていません。

■ 仕組み

YouTube のページに CSS を当てて、Shorts への導線を隠します。
要素を削除するのではなく隠すため、ページの動作を壊しません。
Shorts の URL を開いた場合は、履歴を残さずに通常の YouTube へ戻します。
YouTube 内でリンクを押した場合にも働きます。

■ 注意

YouTube の画面構造が変わると、隠しきれなくなることがあります。
見つけたら GitHub の Issues からお知らせいただけると助かります。
```

英語版:

```
An unofficial extension that hides Shorts from YouTube.

■ What it does

・Hides the Shorts entry in the left navigation (and the mobile bottom tab)
・Hides the Shorts shelf on the home feed
・Hides Shorts in search results
・Hides Shorts in the watch-page sidebar and the subscriptions feed
・Sends Shorts URLs back to the normal YouTube site

All five are independent switches. Changing one from the toolbar popup applies
to any open YouTube tab right away with no reload needed. Works on both desktop
(www.youtube.com) and mobile web (m.youtube.com).

■ Minimal permissions

It only requests the storage permission to remember your switches, plus site
access limited to YouTube. It does not request browsing history (tabs).

■ No data collection

Your switches are stored only in Chrome's built-in storage (chrome.storage.sync)
and are never sent to the developer or any third party. No analytics, no ads.

■ How it works

It applies CSS on YouTube pages to hide Shorts entry points without removing DOM
nodes. Opening a Shorts URL redirects back to the normal YouTube home page via
history replacement, including in-site navigation.

■ Note

When YouTube changes its markup, some entry points may reappear. Reports via
GitHub Issues are welcome.
```

## カテゴリ

第一候補（仕事効率化の文脈に合う・おすすめ）:

```
生産性 > ワークフローと計画（Productivity > Workflow & Planning）
```

代替候補:

- `生産性 > ツール（Productivity > Tools）`（汎用的で堅実）
- `Chrome をカスタマイズ > 機能と UI（Make Chrome Yours > Functionality & UI）`（UI 変更拡張の王道）

## ウェブサイト / サポート / プライバシーポリシー URL

- ウェブサイト: `https://github.com/eruto-apps/NoYouTubeShorts`
- サポート URL: `https://github.com/eruto-apps/NoYouTubeShorts/issues`
- プライバシーポリシー URL: `https://github.com/eruto-apps/NoYouTubeShorts/blob/main/PRIVACY.md`

## 単一用途の説明（Single purpose）

```
YouTube 上の Shorts への導線を隠し、Shorts の URL を通常の YouTube へ
戻すこと。それ以外の機能は持ちません。
```

```
Hiding YouTube's Shorts entry points and redirecting Shorts URLs back to the
normal site. The extension does nothing else.
```

## 権限の正当化（Permission justification）

`storage`:

```
利用者が選んだ 5 つの切り替え（どこを隠すか、リダイレクトするか）を
Chrome のストレージへ保存するためだけに使います。
```

```
Used solely to store the five switches the user sets: which Shorts entry points
to hide, and whether to redirect Shorts URLs.
```

ホスト権限（`https://www.youtube.com/*`・`https://m.youtube.com/*`）:

```
Shorts への導線を隠す CSS を YouTube のページに適用し、Shorts の URL を
判定してリダイレクトするために必要です。他のサイトでは動作しません。
```

```
Needed to apply the hiding CSS on YouTube pages and to recognize Shorts URLs for
the redirect. The extension does not run on any other site.
```

## データ利用の申告（Privacy practices）

すべて「収集しない」で申告します。

- 個人を特定できる情報: 収集しない
- 健康情報 / 財務情報 / 認証情報: 収集しない
- 個人的な通信 / 位置情報: 収集しない
- ウェブ閲覧履歴: **収集しない**（`tabs` 権限を持たず外部送信もしない）
- ユーザーの操作履歴: 収集しない
- ウェブサイトのコンテンツ: 収集しない

以下の 3 点にチェックを入れます。

- 販売しない
- 第三者に提供しない
- 承認された用途以外に使わない

## アップロードする画像とパッケージ

| 種類 | ファイル | 寸法・形式 |
| - | - | - |
| 提出用パッケージ | `release/NoYouTubeShorts-0.1.0.zip`（`npm run zip` で生成） | MV3 ZIP（ルート直下に `manifest.json`） |
| ストアアイコン | `public/icons/icon-128.png` | 128×128 PNG（96×96＋16px 透過余白） |
| スクリーンショット 1 | `assets/store/01-before-after.png` | 1280×800 PNG（アルファなし） |
| スクリーンショット 2 | `assets/store/02-popup.png` | 1280×800 PNG（アルファなし） |
| スクリーンショット 3 | `assets/store/03-redirect-privacy.png` | 1280×800 PNG（アルファなし） |
| スモールプロモタイル（任意） | `assets/store/promo-small-440x280.png` | 440×280 PNG（アルファなし） |
