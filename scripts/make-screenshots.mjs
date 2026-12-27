/**
 * Produce Chrome Web Store screenshots (1280x800, 24-bit PNG, no alpha) and
 * small promotional tiles (440x280) for both Japanese (assets/store/) and
 * English/default (assets/store/en/).
 *
 *   npm run build && node scripts/make-screenshots.mjs
 */
import { execSync } from "node:child_process";
import {
	createReadStream,
	existsSync,
	mkdirSync,
	readFileSync,
	statSync,
} from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const DIST = join(root, "dist");
const OUT_ROOT = join(root, "assets", "store");

const W = 1280;
const H = 800;

const npmBin = process.platform === "win32" ? "npm.cmd" : "npm";
const globalRoot = execSync(`${npmBin} root -g`).toString().trim();
const { chromium } = createRequire(import.meta.url)(
	join(globalRoot, "playwright"),
);

if (!existsSync(join(DIST, "manifest.json"))) {
	console.error("dist が無い。先に npm run build を実行すること");
	process.exit(1);
}

const TYPES = {
	".html": "text/html",
	".js": "text/javascript",
	".css": "text/css",
	".png": "image/png",
	".json": "application/json",
};

const server = createServer((req, res) => {
	const file = join(DIST, decodeURIComponent((req.url ?? "/").split("?")[0]));
	const target =
		existsSync(file) && statSync(file).isDirectory()
			? join(file, "index.html")
			: file;
	if (!existsSync(target)) {
		res.writeHead(404).end();
		return;
	}
	res.writeHead(200, {
		"content-type": TYPES[extname(target)] ?? "application/octet-stream",
	});
	createReadStream(target).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;

const icon32 = `data:image/png;base64,${readFileSync(join(root, "public", "icons", "icon-32.png")).toString("base64")}`;
const icon128 = `data:image/png;base64,${readFileSync(join(root, "public", "icons", "icon-128.png")).toString("base64")}`;

const LOCALE_CONFIGS = [
	{
		code: "ja",
		browserLocale: "ja-JP",
		outDir: OUT_ROOT,
		searchQuery: "ハンドドリップ コーヒー",
		omniboxDisplay:
			"https://www.youtube.com/results?search_query=ハンドドリップ+コーヒー",
		font: `"Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Meiryo", "Segoe UI", sans-serif`,
		h1Compare: "YouTube から Shorts を隠す",
		lblOff: "拡張なし",
		lblOn: "NoYouTubeShorts 有効",
		h1Popup: "場所ごとにオン・オフ",
		h1Redirect: "Shorts の URL を開いたら通常ページへ戻す",
		lblFrom: "開いた URL",
		lblTo: "移動先",
		arrowText: "↓ 自動リダイレクト（履歴を残さず置換）",
		redirectNote:
			"外部リンクから開いた場合も、YouTube 内の遷移でも動作します。<br>この動作は設定ポップアップからオフにできます。",
		specs: [
			{
				h: "権限は storage のみ",
				p: "設定の保存にだけ使います。<br>閲覧履歴は読み取りません。",
			},
			{
				h: "データ収集なし",
				p: "外部送信やアクセス解析、<br>広告は入っていません。",
			},
			{
				h: "YouTube 限定で動作",
				p: "PC 版（www）とモバイル版<br>（m.youtube.com）のみ対象です。",
			},
		],
		promoSub: "YouTube の Shorts を非表示にする",
	},
	{
		code: "en",
		browserLocale: "en-US",
		outDir: join(OUT_ROOT, "en"),
		searchQuery: "pour over coffee",
		omniboxDisplay:
			"https://www.youtube.com/results?search_query=pour+over+coffee",
		font: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`,
		h1Compare: "Hide Shorts from YouTube",
		lblOff: "Without extension",
		lblOn: "With NoYouTubeShorts",
		h1Popup: "Toggle each section individually",
		h1Redirect: "Redirect /shorts/ URLs back to YouTube",
		lblFrom: "Opened URL",
		lblTo: "Redirected to",
		arrowText: "↓ Automatic redirect (replaces history entry)",
		redirectNote:
			"Works for direct links and in-site clicks across YouTube.<br>You can turn redirecting off anytime from the popup.",
		specs: [
			{
				h: "Storage permission only",
				p: "Used only to save your switches.<br>No browsing history permission.",
			},
			{
				h: "No data collection",
				p: "No external requests, analytics,<br>tracking, or ads.",
			},
			{
				h: "YouTube only",
				p: "Runs only on desktop (www)<br>and mobile (m.youtube.com).",
			},
		],
		promoSub: "Hide Shorts entry points on YouTube",
	},
];

async function captureLiveYouTube(searchQuery, browserLocale, withExt) {
	const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`;
	const ctx = await chromium.launchPersistentContext("", {
		headless: false,
		args: withExt
			? [
					`--disable-extensions-except=${DIST}`,
					`--load-extension=${DIST}`,
				]
			: [],
		viewport: { width: 1380, height: 840 },
		locale: browserLocale,
	});
	const page = ctx.pages()[0] ?? (await ctx.newPage());
	await page
		.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 })
		.catch(() => {});
	await page.waitForTimeout(7500);
	const buf = await page.screenshot();
	await ctx.close().catch(() => {});
	return `data:image/png;base64,${buf.toString("base64")}`;
}

const browser = await chromium.launch();

async function capturePopup(localeCode) {
	const messages = JSON.parse(
		readFileSync(
			join(root, "public", "_locales", localeCode, "messages.json"),
			"utf8",
		),
	);
	const popPage = await browser.newPage({
		viewport: { width: W, height: H },
		deviceScaleFactor: 2,
	});
	await popPage.addInitScript(
		({ msgs, lang }) => {
			const state = {};
			window.chrome = {
				i18n: {
					getMessage: (k) => msgs[k]?.message ?? "",
					getUILanguage: () => lang,
				},
				storage: {
					sync: {
						get: async (keys) => {
							const out = {};
							for (const k of Array.isArray(keys)
								? keys
								: Object.keys(keys ?? {})) {
								out[k] = state[k] ?? true;
							}
							return out;
						},
						set: async (items) => Object.assign(state, items),
					},
					onChanged: { addListener: () => {} },
				},
			};
		},
		{ msgs: messages, lang: localeCode },
	);
	await popPage.goto(`http://localhost:${port}/index.html`);
	await popPage.waitForTimeout(500);
	const buf = await popPage.locator("#app").screenshot();
	await popPage.close();
	return `data:image/png;base64,${buf.toString("base64")}`;
}

async function renderShot(outDir, filename, width, height, html) {
	const page = await browser.newPage({
		viewport: { width, height },
		deviceScaleFactor: 1,
	});
	await page.setContent(html);
	await page.waitForTimeout(250);
	await page.screenshot({ path: join(outDir, filename) });
	console.log(`  ${join(outDir, filename)} (${width}x${height})`);
	await page.close();
}

const onlyArg = process.argv[2];
const configsToRun = onlyArg
	? LOCALE_CONFIGS.filter((c) => c.code === onlyArg)
	: LOCALE_CONFIGS;

for (const cfg of configsToRun) {
	mkdirSync(cfg.outDir, { recursive: true });
	console.log(`\n=== Generating screenshots for [${cfg.code}] ===`);
	const offUrl = await captureLiveYouTube(
		cfg.searchQuery,
		cfg.browserLocale,
		false,
	);
	const onUrl = await captureLiveYouTube(
		cfg.searchQuery,
		cfg.browserLocale,
		true,
	);
	const popupUrl = await capturePopup(cfg.code);

	await renderShot(
		cfg.outDir,
		"01-before-after.png",
		W,
		H,
		`<!doctype html><html lang="${cfg.code}"><head><meta charset="utf-8"><style>
			* { box-sizing: border-box; }
			body {
				margin: 0; width: ${W}px; height: ${H}px; overflow: hidden;
				font-family: ${cfg.font}; background: #f2f3f5; color: #181a1f;
				padding: 48px 44px 42px; display: flex; flex-direction: column;
			}
			h1 { margin: 0 0 34px; text-align: center; font-size: 32px; font-weight: 700; letter-spacing: 0.01em; }
			.cols { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
			.col { display: flex; flex-direction: column; gap: 10px; min-height: 0; }
			.label { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #5c6370; padding-left: 2px; }
			.label.after { color: #181a1f; }
			.label img { width: 18px; height: 18px; display: block; }
			.frame {
				flex: 1; min-height: 0; background: #ffffff; border: 1px solid #d5d9e0; border-radius: 10px;
				overflow: hidden; box-shadow: 0 10px 26px rgba(15, 23, 42, 0.07); display: flex; flex-direction: column;
			}
			.winbar {
				height: 28px; flex: none; background: #f8f9fa; border-bottom: 1px solid #e6e8ec;
				padding: 0 12px; display: flex; align-items: center; gap: 6px;
			}
			.wd { width: 8px; height: 8px; border-radius: 50%; background: #d4d7dd; }
			.wurl { margin-left: 8px; font-size: 11px; color: #7b818c; font-family: ui-monospace, Consolas, monospace; }
			.shot { flex: 1; min-height: 0; overflow: hidden; background: #fff; }
			.shot img { width: 100%; height: 100%; object-fit: cover; object-position: left top; display: block; }
		</style></head><body>
			<h1>${cfg.h1Compare}</h1>
			<div class="cols">
				<div class="col">
					<div class="label">${cfg.lblOff}</div>
					<div class="frame">
						<div class="winbar"><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wurl">youtube.com/results</span></div>
						<div class="shot"><img src="${offUrl}"></div>
					</div>
				</div>
				<div class="col">
					<div class="label after"><img src="${icon32}"> ${cfg.lblOn}</div>
					<div class="frame">
						<div class="winbar"><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wurl">youtube.com/results</span></div>
						<div class="shot"><img src="${onUrl}"></div>
					</div>
				</div>
			</div>
		</body></html>`,
	);

	await renderShot(
		cfg.outDir,
		"02-popup.png",
		W,
		H,
		`<!doctype html><html lang="${cfg.code}"><head><meta charset="utf-8"><style>
			* { box-sizing: border-box; }
			body {
				margin: 0; width: ${W}px; height: ${H}px; overflow: hidden;
				font-family: ${cfg.font}; background: #f2f3f5; color: #181a1f;
				padding: 46px 76px 0; display: flex; flex-direction: column; align-items: center;
			}
			h1 { margin: 0 0 32px; font-size: 32px; font-weight: 700; letter-spacing: 0.01em; }
			.browser {
				width: 1080px; flex: 1; background: #ffffff;
				border: 1px solid #d5d9e0; border-bottom: none; border-radius: 12px 12px 0 0;
				box-shadow: 0 14px 40px rgba(15, 23, 42, 0.09); overflow: hidden;
				display: flex; flex-direction: column; position: relative;
			}
			.chrome-top {
				height: 46px; flex: none; background: #f1f3f4; border-bottom: 1px solid #dadce0;
				padding: 0 16px; display: flex; align-items: center; gap: 12px;
			}
			.dots { display: flex; gap: 7px; }
			.dots span { width: 10px; height: 10px; border-radius: 50%; background: #cfd3d9; }
			.omnibox {
				flex: 1; height: 30px; background: #ffffff; border: 1px solid #dfe1e5; border-radius: 999px;
				padding: 0 14px; display: flex; align-items: center;
				font-size: 12.5px; color: #5f6368; font-family: ui-monospace, Consolas, monospace;
			}
			.toolbar-icons { display: flex; align-items: center; gap: 8px; }
			.t-dummy { width: 22px; height: 22px; border-radius: 50%; background: #dadce0; }
			.t-ext { width: 30px; height: 30px; border-radius: 7px; background: #dfe3e8; display: flex; align-items: center; justify-content: center; }
			.t-ext img { width: 20px; height: 20px; display: block; }
			.viewport { flex: 1; position: relative; overflow: hidden; background: #ffffff; }
			.viewport .bg-yt { width: 100%; height: 100%; object-fit: cover; object-position: left top; opacity: 0.42; display: block; }
			.popup-float {
				position: absolute; top: 10px; right: 44px;
				background: #ffffff; border: 1px solid #d5d9e0; border-radius: 10px;
				box-shadow: 0 18px 44px rgba(15, 23, 42, 0.22); overflow: hidden;
			}
			.popup-float img { width: 380px; height: auto; display: block; }
		</style></head><body>
			<h1>${cfg.h1Popup}</h1>
			<div class="browser">
				<div class="chrome-top">
					<div class="dots"><span></span><span></span><span></span></div>
					<div class="omnibox">${cfg.omniboxDisplay}</div>
					<div class="toolbar-icons">
						<div class="t-ext"><img src="${icon32}"></div>
						<div class="t-dummy"></div>
					</div>
				</div>
				<div class="viewport">
					<img class="bg-yt" src="${onUrl}">
					<div class="popup-float"><img src="${popupUrl}"></div>
				</div>
			</div>
		</body></html>`,
	);

	await renderShot(
		cfg.outDir,
		"03-redirect-privacy.png",
		W,
		H,
		`<!doctype html><html lang="${cfg.code}"><head><meta charset="utf-8"><style>
			* { box-sizing: border-box; }
			body {
				margin: 0; width: ${W}px; height: ${H}px; overflow: hidden;
				font-family: ${cfg.font}; background: #f2f3f5; color: #181a1f;
				padding: 64px 120px 56px; display: flex; flex-direction: column; align-items: center; justify-content: space-between;
			}
			h1 { margin: 0; font-size: 32px; font-weight: 700; text-align: center; letter-spacing: 0.01em; }
			.diagram {
				width: 840px; background: #ffffff; border: 1px solid #d5d9e0; border-radius: 12px;
				padding: 44px 52px; box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06);
				display: flex; flex-direction: column; gap: 20px;
			}
			.bar-row { display: flex; align-items: center; gap: 16px; }
			.bar-lbl { width: 108px; flex: none; font-size: 13px; font-weight: 600; color: #5c6370; }
			.addr {
				flex: 1; height: 48px; background: #f6f7f9; border: 1px solid #d9dde4; border-radius: 999px;
				padding: 0 22px; display: flex; align-items: center;
				font-family: ui-monospace, Consolas, monospace; font-size: 16px; color: #3c424d;
			}
			.addr .hi { color: #c81010; font-weight: 700; }
			.addr.dest { background: #ffffff; border-color: #aeb6c2; color: #181a1f; font-weight: 600; }
			.arrow-row { padding-left: 124px; font-size: 14px; color: #6b7280; display: flex; align-items: center; gap: 10px; }
			.diagram-note { margin: 6px 0 0 124px; font-size: 14px; color: #5c6370; line-height: 1.65; }
			.specs { width: 840px; display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1px solid #d5d9e0; padding-top: 26px; gap: 32px; }
			.spec h2 { margin: 0 0 6px; font-size: 15px; font-weight: 700; color: #181a1f; }
			.spec p { margin: 0; font-size: 13.5px; color: #5c6370; line-height: 1.6; }
		</style></head><body>
			<h1>${cfg.h1Redirect}</h1>
			<div class="diagram">
				<div class="bar-row">
					<div class="bar-lbl">${cfg.lblFrom}</div>
					<div class="addr">https://www.youtube.com<span class="hi">/shorts/xxxxx</span></div>
				</div>
				<div class="arrow-row">${cfg.arrowText}</div>
				<div class="bar-row">
					<div class="bar-lbl">${cfg.lblTo}</div>
					<div class="addr dest">https://www.youtube.com/</div>
				</div>
				<p class="diagram-note">${cfg.redirectNote}</p>
			</div>
			<div class="specs">
				${cfg.specs.map((s) => `<div class="spec"><h2>${s.h}</h2><p>${s.p}</p></div>`).join("")}
			</div>
		</body></html>`,
	);

	await renderShot(
		cfg.outDir,
		"promo-small-440x280.png",
		440,
		280,
		`<!doctype html><html lang="${cfg.code}"><head><meta charset="utf-8"><style>
			* { box-sizing: border-box; }
			body {
				margin: 0; width: 440px; height: 280px; overflow: hidden;
				font-family: ${cfg.font}; background: #f4f5f7; color: #181a1f;
				display: flex; flex-direction: column; align-items: center; justify-content: center;
				text-align: center; gap: 10px; padding: 24px;
			}
			img { width: 84px; height: 84px; display: block; }
			h1 { margin: 2px 0 0; font-size: 24px; font-weight: 700; }
			p { margin: 0; font-size: 13.5px; color: #5c6370; }
		</style></head><body>
			<img src="${icon128}">
			<h1>NoYouTubeShorts</h1>
			<p>${cfg.promoSub}</p>
		</body></html>`,
	);
}

await browser.close();
server.close();
console.log("書き出し完了");
