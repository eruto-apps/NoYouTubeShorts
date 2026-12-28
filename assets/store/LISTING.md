# Chrome ウェブストア 掲載文（7 言語対応）

ダッシュボードの各言語タブへそのまま貼れる形でまとめてあります。
`manifest.json` の `default_locale` は `en`（英語）で、本体 UI も 7 言語（`en`, `ja`, `zh_CN`, `zh_TW`, `es`, `ko`, `pt_BR`）に対応しています。

---

## 共通設定

- **アイテム名**: `NoYouTubeShorts`
- **カテゴリ**: `生産性 > ワークフローと計画（Productivity > Workflow & Planning）`（代替: `生産性 > ツール` / `機能と UI`）
- **ウェブサイト**: `https://github.com/eruto-apps/NoYouTubeShorts`
- **サポート URL**: `https://github.com/eruto-apps/NoYouTubeShorts/issues`
- **プライバシーポリシー URL**: `https://github.com/eruto-apps/NoYouTubeShorts/blob/main/PRIVACY.md`

---

## 1. English (`en` — Default)

概要（上限 132 文字）:

```
Hide YouTube Shorts entry points and redirect /shorts/ URLs back to normal YouTube. Every switch can be toggled individually.
```

詳細な説明:

```
An unofficial extension that hides Shorts from YouTube.

What it does:
- Hides the Shorts link in the navigation menu (and the mobile bottom tab)
- Hides the Shorts shelf on the home feed
- Hides Shorts in search results
- Hides Shorts in the watch-page sidebar and the subscriptions feed
- Redirects /shorts/ URLs back to the normal YouTube home page

All five options can be toggled independently from the toolbar popup and apply immediately to open YouTube tabs without reloading. Works on both desktop (www.youtube.com) and mobile web (m.youtube.com).

Minimal permissions:
Only requests the storage permission to remember your toggles, plus site access limited to YouTube. No browsing history (tabs) permission is requested.

No data collection:
Settings are stored only via Chrome's built-in storage (chrome.storage.sync) and are never sent to the developer or any third party. No analytics, no tracking, no ads.

Note:
Because hiding relies on YouTube's page structure, updates on YouTube may cause some Shorts elements to reappear. Reports via GitHub Issues are welcome.
```

---

## 2. 日本語 (`ja`)

概要（上限 132 文字）:

```
YouTube から Shorts への導線を隠し、Shorts を開いても通常の YouTube へ戻します。隠す場所は項目ごとにオンオフできます。
```

詳細な説明:

```
YouTube から Shorts を見えなくする非公式の拡張機能です。

■ できること
・左メニュー（モバイル版では下部タブ）の「ショート」を隠す
・ホームの Shorts 棚を隠す
・検索結果の Shorts を隠す
・関連動画と登録チャンネルの Shorts を隠す
・Shorts を開いたら通常の YouTube へ戻す

5 つとも独立してオンオフできます。ツールバーのアイコンから切り替えると、開いている YouTube のタブにすぐ反映されます。再読み込みは要りません。PC 版（www.youtube.com）とモバイル版（m.youtube.com）に対応しています。

■ 求める権限は「storage」だけです
設定値の保存にしか使いません。閲覧履歴を読む tabs 権限は求めないため、インストール時に「閲覧履歴の読み取り」の警告は出ません（動作対象である YouTube のページ読み込み権限のみ必要です）。

■ 集めるデータはありません
設定値は Chrome の同期ストレージ（chrome.storage.sync）に保存されるだけで、開発者サーバーや第三者へ送信することはありません。解析ツールも広告も入っていません。

■ 注意
YouTube の画面構造が変わると、隠しきれなくなることがあります。見つけたら GitHub の Issues からお知らせいただけると助かります。
```

---

## 3. 简体中文 (`zh_CN`)

概要（上限 132 文字）:

```
隐藏 YouTube 中的 Shorts 入口，并在打开 /shorts/ 链接时自动返回普通 YouTube 页面。支持按区域单独开关。
```

詳細な説明:

```
一款非官方的 YouTube Shorts 隐藏扩展程序。

主要功能：
- 隐藏左侧导航栏（移动端为底部标签栏）中的 Shorts 入口
- 隐藏首页的 Shorts 推荐栏目
- 隐藏搜索结果中的 Shorts
- 隐藏相关视频与订阅内容中的 Shorts
- 打开 /shorts/ 链接时自动跳回普通 YouTube 首页

5 项功能均可在工具栏弹窗中独立开启或关闭，修改后无需刷新页面即可立即生效。支持桌面版（www.youtube.com）与移动网页版（m.youtube.com）。

最小权限与隐私保护：
- 仅请求 storage 权限用于保存开关设置，不请求浏览记录（tabs）权限。
- 设置仅保存在 Chrome 自带同步存储（chrome.storage.sync）中，不收集、不上传任何数据，无统计、无广告。

说明：
若因 YouTube 页面结构更新导致部分 Shorts 重新出现，欢迎通过 GitHub Issues 反馈。
```

---

## 4. 繁體中文 (`zh_TW`)

概要（上限 132 文字）:

```
隱藏 YouTube 中的 Shorts 入口，並在開啟 /shorts/ 網址時自動返回一般 YouTube 頁面。各項功能皆可單獨開關。
```

詳細な説明:

```
一款非官方的 YouTube Shorts 隱藏擴充功能。

主要功能：
- 隱藏左側導覽列（行動版為底部標籤列）中的 Shorts 入口
- 隱藏首頁的 Shorts 區塊
- 隱藏搜尋結果中的 Shorts
- 隱藏相關影片與訂閱內容中的 Shorts
- 開啟 /shorts/ 網址時自動導回一般 YouTube 首頁

5 項設定皆可從工具列彈出視窗獨立開關，變更後無須重新整理即可即時套用到已開啟的 YouTube 分頁。同時支援桌面版（www.youtube.com）與行動網頁版（m.youtube.com）。

最小權限與隱私：
- 僅要求 storage 權限以儲存偏好設定，不要求瀏覽紀錄（tabs）權限。
- 不收集或傳送任何資料至外部伺服器，無追蹤、無廣告。

注意事項：
若因 YouTube 介面改版而再次出現 Shorts，歡迎透過 GitHub Issues 回報。
```

---

## 5. Español (`es`)

概要（上限 132 文字）:

```
Oculta los accesos a YouTube Shorts y redirige las URL /shorts/ al YouTube normal. Cada opción se puede activar por separado.
```

詳細な説明:

```
Extensión no oficial para ocultar YouTube Shorts.

Funciones:
- Oculta el enlace a Shorts en el menú lateral (y en la barra inferior móvil)
- Oculta la sección de Shorts en la página de Inicio
- Oculta Shorts en los resultados de búsqueda
- Oculta Shorts en videos relacionados y en el feed de suscripciones
- Redirige las URL /shorts/ a la página normal de YouTube

Las cinco opciones se activan o desactivan de forma independiente desde el menú emergente y se aplican al instante sin recargar la página. Compatible con versión de escritorio (www.youtube.com) y web móvil (m.youtube.com).

Permisos mínimos y privacidad:
- Solo solicita el permiso storage para guardar tus ajustes; no solicita acceso al historial de navegación (tabs).
- No recopila ni envía ningún dato. Sin analíticas ni anuncios.

Nota:
Si YouTube cambia la estructura de su página y vuelven a aparecer Shorts, puedes reportarlo en GitHub Issues.
```

---

## 6. 한국어 (`ko`)

概要（上限 132 文字）:

```
YouTube에서 Shorts 진입 경로를 숨기고 /shorts/ URL을 열면 일반 YouTube로 되돌립니다. 항목별로 켜고 끌 수 있습니다.
```

詳細な説明:

```
YouTube에서 Shorts를 숨기는 비공식 확장 프로그램입니다.

주요 기능:
- 왼쪽 탐색 메뉴(모바일 하단 탭 포함)의 Shorts 숨기기
- 홈 피드의 Shorts 선반 숨기기
- 검색 결과의 Shorts 숨기기
- 관련 동영상 및 구독 피드의 Shorts 숨기기
- /shorts/ URL을 열면 일반 YouTube 홈으로 자동 이동

5가지 항목을 툴바 팝업에서 개별적으로 켜고 끌 수 있으며, 새로고침 없이 열린 YouTube 탭에 바로 반영됩니다. 데스크톱(www.youtube.com)과 모바일 웹(m.youtube.com) 모두 지원합니다.

최소 권한 및 개인정보 보호:
- 설정 저장을 위한 storage 권한만 사용하며, 방문 기록(tabs) 권한은 요청하지 않습니다.
- 외부 서버로 데이터를 수집·전송하지 않으며 광고나 추적 코드가 없습니다.

안내:
YouTube 화면 구조 변경으로 일부 Shorts가 다시 표시될 경우 GitHub Issues로 제보해 주세요.
```

---

## 7. Português (Brasil) (`pt_BR`)

概要（上限 132 文字）:

```
Oculta os atalhos do YouTube Shorts e redireciona URLs /shorts/ para o YouTube normal. Cada opção pode ser alternada à parte.
```

詳細な説明:

```
Extensão não oficial para ocultar o YouTube Shorts.

Recursos:
- Oculta o botão Shorts no menu lateral (e na barra inferior móvel)
- Oculta a seção Shorts na página inicial
- Oculta Shorts nos resultados de pesquisa
- Oculta Shorts nos vídeos relacionados e no feed de inscrições
- Redireciona URLs /shorts/ de volta à página inicial normal do YouTube

Todas as cinco opções podem ser ligadas ou desligadas individualmente pelo popup da extensão e são aplicadas imediatamente nas abas abertas sem recarregar. Funciona no desktop (www.youtube.com) e na versão móvel web (m.youtube.com).

Permissões mínimas e privacidade:
- Solicita apenas a permissão storage para salvar suas preferências; não solicita acesso ao histórico de navegação (tabs).
- Não coleta nem envia dados. Sem rastreamento nem anúncios.

Observação:
Se o YouTube alterar o layout da página e algum bloco de Shorts voltar a aparecer, relate no GitHub Issues.
```

---

## 単一用途・権限の正当化・プライバシー申告（ダッシュボード Privacy タブ）

### Single purpose
```
Hiding YouTube Shorts entry points and redirecting /shorts/ URLs back to the normal YouTube site. The extension does nothing else.
```

### `storage` permission justification
```
Used solely to store the five boolean switches configured by the user (which Shorts surfaces to hide and whether to redirect /shorts/ URLs).
```

### Host permission justification (`https://www.youtube.com/*`, `https://m.youtube.com/*`)
```
Needed to inject CSS that hides Shorts entry points on YouTube pages and to detect /shorts/ paths for redirection. The extension does not run on any other websites.
```

### Data usage disclosures
- すべて「収集しない」
- 3 項目の認証チェックをすべて ON

---

## アップロードする画像とパッケージ

| 種類 | ファイル | 備考 |
| - | - | - |
| 提出用パッケージ | `release/NoYouTubeShorts-0.1.1.zip` | 7 言語 `_locales` 込み |
| ストアアイコン | `public/icons/icon-128.png` | 128×128 PNG（16px 透過余白） |
| 英語 / デフォルト スクショ | `assets/store/en/01-before-after.png` 〜 `03-redirect-privacy.png` | 1280×800 PNG（アルファなし） |
| 英語 / デフォルト プロモ | `assets/store/en/promo-small-440x280.png` | 440×280 PNG（アルファなし） |
| 日本語タブ用 スクショ | `assets/store/01-before-after.png` 〜 `03-redirect-privacy.png` | 1280×800 PNG（アルファなし） |
| 日本語タブ用 プロモ | `assets/store/promo-small-440x280.png` | 440×280 PNG（アルファなし） |
