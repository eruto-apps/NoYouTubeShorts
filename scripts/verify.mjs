/**
 * Automated pre-publish verification for NoYouTubeShorts.
 *
 *   npm run build && npm run zip && npm run verify
 *
 * When release/NoYouTubeShorts-<version>.zip exists, this script extracts the
 * actual release ZIP into a temp folder and loads that extracted copy into
 * Chromium — verifying the exact archive submitted to the Chrome Web Store.
 */
import { execFileSync, execSync } from "node:child_process";
import {
	existsSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const DIST = join(root, "dist");

const npmBin = process.platform === "win32" ? "npm.cmd" : "npm";
const globalRoot = execSync(`${npmBin} root -g`).toString().trim();
const { chromium } = createRequire(import.meta.url)(
	join(globalRoot, "playwright"),
);

const results = [];
function check(name, pass, detail = "") {
	results.push({ name, pass, detail });
	const mark = pass ? "PASS" : "FAIL";
	console.log(`[${mark}] ${name}${detail ? ` — ${detail}` : ""}`);
}

function walkFiles(dir, prefix = "") {
	const out = [];
	for (const entry of readdirSync(dir)) {
		const full = join(dir, entry);
		const rel = prefix ? `${prefix}/${entry}` : entry;
		if (statSync(full).isDirectory()) {
			out.push(...walkFiles(full, rel));
		} else {
			out.push(rel);
		}
	}
	return out;
}

function pngDimensions(filePath) {
	const buf = readFileSync(filePath);
	return {
		width: buf.readUInt32BE(16),
		height: buf.readUInt32BE(20),
		colorType: buf[25],
	};
}

// -------------------------------------------------------------------------
// 0. If release ZIP exists, verify & extract it so we test the actual upload
// -------------------------------------------------------------------------
if (!existsSync(join(DIST, "manifest.json"))) {
	console.error(
		"dist/manifest.json が見つかりません。先に npm run build を実行してください。",
	);
	process.exit(1);
}

const distManifest = JSON.parse(
	readFileSync(join(DIST, "manifest.json"), "utf8"),
);
const zipPath = join(
	root,
	"release",
	`NoYouTubeShorts-${distManifest.version}.zip`,
);

let loadDir = DIST;
let tempExtractDir = null;

if (existsSync(zipPath)) {
	tempExtractDir = mkdtempSync(join(tmpdir(), "nys-zip-verify-"));
	let entries = [];
	if (process.platform === "win32") {
		const ps = [
			"Add-Type -AssemblyName System.IO.Compression.FileSystem",
			`$z = [System.IO.Compression.ZipFile]::OpenRead('${zipPath.replace(/'/g, "''")}')`,
			"$z.Entries | ForEach-Object { Write-Output $_.FullName }",
			"$z.Dispose()",
			`[System.IO.Compression.ZipFile]::ExtractToDirectory('${zipPath.replace(/'/g, "''")}', '${tempExtractDir.replace(/'/g, "''")}')`,
		].join("; ");
		entries = execFileSync(
			"powershell.exe",
			["-NoProfile", "-Command", ps],
			{
				encoding: "utf8",
			},
		)
			.trim()
			.split(/\r?\n/)
			.filter(Boolean);
	} else {
		entries = execFileSync("unzip", ["-Z1", zipPath], { encoding: "utf8" })
			.trim()
			.split(/\r?\n/)
			.filter(Boolean);
		execFileSync("unzip", ["-q", zipPath, "-d", tempExtractDir]);
	}

	check(
		"提出用 ZIP: ルート直下に manifest.json がありパス区切りが '/'",
		entries.includes("manifest.json") &&
			entries.every((e) => !e.includes("\\")),
		`entries=${entries.length}`,
	);
	loadDir = tempExtractDir;
}

try {
	// -------------------------------------------------------------------------
	// 1. Static manifest & asset checks on the exact directory loaded into Chrome
	// -------------------------------------------------------------------------
	const manifest = JSON.parse(
		readFileSync(join(loadDir, "manifest.json"), "utf8"),
	);
	const files = walkFiles(loadDir);

	check("manifest_version === 3", manifest.manifest_version === 3);
	check(
		"permissions は storage のみ",
		Array.isArray(manifest.permissions) &&
			manifest.permissions.length === 1 &&
			manifest.permissions[0] === "storage",
		JSON.stringify(manifest.permissions),
	);
	check(
		"host_permissions を持たず matches は YouTube 限定",
		!manifest.host_permissions &&
			manifest.content_scripts?.[0]?.matches?.every((m) =>
				/^https:\/\/(www|m)\.youtube\.com\/\*$/.test(m),
			),
		JSON.stringify(manifest.content_scripts?.[0]?.matches),
	);
	check(
		"name / default_locale / description が正しい",
		manifest.name.length <= 75 &&
			manifest.default_locale === "en" &&
			manifest.description === "__MSG_extDescription__",
		`name=${manifest.name.length}, default_locale=${manifest.default_locale}, description=${manifest.description}`,
	);
	const expectedLocales = ["en", "ja", "zh_CN", "zh_TW", "es", "ko", "pt_BR"];
	const requiredKeys = [
		"extDescription",
		"settingsAriaLabel",
		"settingRedirectLabel",
		"settingRedirectNote",
		"settingHideSidebarLabel",
		"settingHideHomeLabel",
		"settingHideSearchLabel",
		"settingHideRelatedLabel",
		"statusEnabled",
		"statusDisabled",
		"statusSaveError",
	];
	let allLocalesOk = true;
	const localeDetails = [];
	for (const loc of expectedLocales) {
		const p = join(loadDir, "_locales", loc, "messages.json");
		if (!existsSync(p)) {
			allLocalesOk = false;
			localeDetails.push(`${loc}:missing`);
			continue;
		}
		const data = JSON.parse(readFileSync(p, "utf8"));
		const missing = requiredKeys.filter((k) => !data[k]?.message?.trim());
		const descLen = data.extDescription?.message?.length ?? 0;
		if (missing.length > 0 || descLen === 0 || descLen > 132) {
			allLocalesOk = false;
			localeDetails.push(
				`${loc}:bad(missing=${missing.length},len=${descLen})`,
			);
		} else {
			localeDetails.push(`${loc}:${descLen}`);
		}
	}
	check(
		`全 ${expectedLocales.length} 言語の _locales/*/messages.json が有効`,
		allLocalesOk,
		localeDetails.join(", "),
	);
	check(
		"パッケージ内にソースマップや隠しファイルが混入していない",
		files.every((f) => !f.endsWith(".map") && !f.startsWith(".")),
		`files=${files.length}`,
	);

	for (const size of [16, 32, 48, 128]) {
		const rel = manifest.icons?.[String(size)];
		const full = rel ? join(loadDir, rel) : "";
		const okFile = Boolean(rel) && existsSync(full);
		const dim = okFile ? pngDimensions(full) : null;
		check(
			`icon-${size}.png が存在し ${size}x${size} RGBA`,
			Boolean(
				dim &&
					dim.width === size &&
					dim.height === size &&
					dim.colorType === 6,
			),
			dim
				? `${dim.width}x${dim.height} colorType=${dim.colorType}`
				: "missing",
		);
	}

	// -------------------------------------------------------------------------
	// 2-6. Live Chromium checks loading the extracted release ZIP directly
	// -------------------------------------------------------------------------
	const ctx = await chromium.launchPersistentContext("", {
		headless: false,
		args: [
			`--disable-extensions-except=${loadDir}`,
			`--load-extension=${loadDir}`,
		],
		viewport: { width: 1400, height: 840 },
		locale: "ja-JP",
	});

	try {
		const page = ctx.pages()[0] ?? (await ctx.newPage());

		// --- 2. Desktop search & docked/drawer sidebar ---
		const SEARCH_URL = `https://www.youtube.com/results?search_query=${encodeURIComponent("ハンドドリップ コーヒー")}`;
		await page.goto(SEARCH_URL, {
			waitUntil: "domcontentloaded",
			timeout: 30000,
		});
		await page.waitForTimeout(7000);

		const desktopStats = await page.evaluate(() => {
			const shortsLinks = [
				...document.querySelectorAll('a[href^="/shorts"]'),
			];
			const visibleShorts = shortsLinks.filter(
				(el) =>
					el.offsetParent !== null &&
					el.getBoundingClientRect().height > 0,
			).length;
			const firstRealShortPath =
				document
					.querySelector('a[href^="/shorts/"]')
					?.getAttribute("href")
					?.split("?")[0] ?? null;
			const firstWatchHref =
				document
					.querySelector(
						'ytd-video-renderer a#thumbnail[href^="/watch?v="]',
					)
					?.getAttribute("href") ?? null;
			const normalVideos = [
				...document.querySelectorAll("ytd-video-renderer"),
			].filter(
				(el) =>
					el.offsetParent !== null &&
					el.getBoundingClientRect().height > 0,
			).length;
			const taggedEntries = document.querySelectorAll(
				"[data-nys-shorts-entry]",
			).length;
			const taggedChips = document.querySelectorAll(
				"ytd-search-header-renderer [data-nys-shorts-chip]",
			).length;
			const visibleTaggedChips = [
				...document.querySelectorAll(
					"ytd-search-header-renderer [data-nys-shorts-chip]",
				),
			].filter(
				(el) =>
					el.offsetParent !== null &&
					el.getBoundingClientRect().height > 0,
			).length;
			const visibleOtherChips = [
				...document.querySelectorAll(
					"ytd-search-header-renderer yt-chip-cloud-chip-renderer:not([data-nys-shorts-chip])",
				),
			].filter(
				(el) =>
					el.offsetParent !== null &&
					el.getBoundingClientRect().height > 0,
			).length;
			const styleInjected = Boolean(
				document.getElementById("no-youtube-shorts-style"),
			);
			return {
				totalShortsLinks: shortsLinks.length,
				visibleShorts,
				firstRealShortPath,
				firstWatchHref,
				normalVideos,
				taggedEntries,
				taggedChips,
				visibleTaggedChips,
				visibleOtherChips,
				styleInjected,
			};
		});

		check(
			"デスクトップ検索: スタイル注入＆Shorts 非表示",
			desktopStats.styleInjected &&
				desktopStats.totalShortsLinks > 0 &&
				desktopStats.visibleShorts === 0,
			JSON.stringify({
				totalShortsLinks: desktopStats.totalShortsLinks,
				visibleShorts: desktopStats.visibleShorts,
				taggedEntries: desktopStats.taggedEntries,
			}),
		);
		check(
			"デスクトップ検索: 通常動画は表示されたまま",
			desktopStats.normalVideos >= 3,
			`normalVideos=${desktopStats.normalVideos}`,
		);
		check(
			"デスクトップ左メニュー（展開状態）: Shorts を検出・非表示",
			desktopStats.taggedEntries >= 1,
			`taggedEntries=${desktopStats.taggedEntries}`,
		);
		check(
			"デスクトップ検索フィルタ: Shorts チップ非表示＆他チップ維持",
			desktopStats.taggedChips >= 1 &&
				desktopStats.visibleTaggedChips === 0 &&
				desktopStats.visibleOtherChips >= 4,
			JSON.stringify({
				taggedChips: desktopStats.taggedChips,
				visibleTaggedChips: desktopStats.visibleTaggedChips,
				visibleOtherChips: desktopStats.visibleOtherChips,
			}),
		);

		// Narrow viewport: check mini sidebar + drawer toggle
		await page.setViewportSize({ width: 1100, height: 800 });
		await page.waitForTimeout(1000);
		await page
			.click("#guide-button button", { timeout: 5000 })
			.catch(() => {});
		await page.waitForTimeout(1000);
		const drawerVisibleShorts = await page.evaluate(
			() =>
				[
					...document.querySelectorAll(
						"ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer",
					),
				].filter((el) => {
					const d =
						el.querySelector("svg path")?.getAttribute("d") ?? "";
					const isShorts =
						d.startsWith("m13.467 1.19") ||
						Boolean(el.querySelector('a[href^="/shorts"]'));
					return (
						isShorts &&
						el.offsetParent !== null &&
						el.getBoundingClientRect().height > 0
					);
				}).length,
		);
		check(
			"デスクトップ左メニュー（縮小・ドロワー開閉）: Shorts 非表示",
			drawerVisibleShorts === 0,
			`drawerVisibleShorts=${drawerVisibleShorts}`,
		);
		await page.setViewportSize({ width: 1400, height: 840 });

		// --- 3. Resolve Extension ID & Real Popup Live Toggle + In-Page SPA Click Redirect ---
		const extPage = await ctx.newPage();
		await extPage.goto("chrome://extensions", {
			waitUntil: "domcontentloaded",
		});
		await extPage.waitForTimeout(1000);
		const extId = await extPage.evaluate(() => {
			const mgr = document.querySelector("extensions-manager");
			const list = mgr?.shadowRoot?.querySelector("extensions-item-list");
			const items =
				list?.shadowRoot?.querySelectorAll("extensions-item") ?? [];
			for (const item of items) {
				const name = item.shadowRoot
					?.querySelector("#name")
					?.textContent?.trim();
				if (name === "NoYouTubeShorts") return item.getAttribute("id");
			}
			return null;
		});
		await extPage.close();
		check("拡張 ID を取得できた", Boolean(extId), extId ?? "not found");

		if (extId) {
			const popup = await ctx.newPage();
			await popup.goto(`chrome-extension://${extId}/index.html`, {
				waitUntil: "domcontentloaded",
			});
			await popup.waitForTimeout(600);

			const initialBoxes = await popup.evaluate(() =>
				[
					...document.querySelectorAll(
						'#settings input[type="checkbox"]',
					),
				].map((el) => el.checked),
			);
			check(
				"ポップアップ: 5 項目すべて初期値 ON で描画",
				initialBoxes.length === 5 && initialBoxes.every(Boolean),
				`count=${initialBoxes.length}`,
			);

			// Toggle OFF "検索結果の Shorts を隠す" (index 3)
			const checkboxes = popup.locator(
				'#settings input[type="checkbox"]',
			);
			await checkboxes.nth(3).click();
			await page.waitForTimeout(800);
			const afterOff = await page.evaluate(() => ({
				visibleSearchShorts: [
					...document.querySelectorAll(
						'ytd-search a[href^="/shorts/"]',
					),
				].filter(
					(el) =>
						el.offsetParent !== null &&
						el.getBoundingClientRect().height > 0,
				).length,
				visibleShortsChips: [
					...document.querySelectorAll(
						"ytd-search-header-renderer [data-nys-shorts-chip]",
					),
				].filter(
					(el) =>
						el.offsetParent !== null &&
						el.getBoundingClientRect().height > 0,
				).length,
			}));
			check(
				"ポップアップ切替(OFF): リロードなしで検索結果 Shorts とフィルタチップが再表示",
				afterOff.visibleSearchShorts > 0 &&
					afterOff.visibleShortsChips >= 1,
				JSON.stringify(afterOff),
			);

			// Test in-page SPA click redirect while search Shorts are visible!
			await page.bringToFront();
			await page
				.locator('ytd-search a[href^="/shorts/"]')
				.first()
				.click({ timeout: 5000 });
			await page.waitForTimeout(3500);
			check(
				"サイト内クリック（SPA 遷移）: Shorts クリックで通常トップへリダイレクト",
				page.url() === "https://www.youtube.com/",
				page.url(),
			);

			// Return to search, re-enable search hiding, verify live re-hide
			await page.goto(SEARCH_URL, {
				waitUntil: "domcontentloaded",
				timeout: 30000,
			});
			await page.waitForTimeout(5000);
			await popup.bringToFront();
			await checkboxes.nth(3).click();
			await page.waitForTimeout(800);
			const afterOn = await page.evaluate(() => ({
				visibleSearchShorts: [
					...document.querySelectorAll(
						'ytd-search a[href^="/shorts/"]',
					),
				].filter(
					(el) =>
						el.offsetParent !== null &&
						el.getBoundingClientRect().height > 0,
				).length,
				visibleShortsChips: [
					...document.querySelectorAll(
						"ytd-search-header-renderer [data-nys-shorts-chip]",
					),
				].filter(
					(el) =>
						el.offsetParent !== null &&
						el.getBoundingClientRect().height > 0,
				).length,
			}));
			check(
				"ポップアップ切替(ON): リロードなしで検索結果 Shorts とフィルタチップが再び非表示",
				afterOn.visibleSearchShorts === 0 &&
					afterOn.visibleShortsChips === 0,
				JSON.stringify(afterOn),
			);
			await popup.close();
		}

		// --- 4. Watch page related videos safety check ---
		if (desktopStats.firstWatchHref) {
			const wPage = await ctx.newPage();
			await wPage.goto(
				`https://www.youtube.com${desktopStats.firstWatchHref}`,
				{ waitUntil: "domcontentloaded", timeout: 30000 },
			);
			await wPage.waitForTimeout(6000);
			await wPage.evaluate(() => window.scrollBy(0, 700));
			await wPage.waitForTimeout(1500);
			const watchStats = await wPage.evaluate(() => {
				const sec = document.querySelector(
					"ytd-watch-next-secondary-results-renderer",
				);
				const visibleShorts = sec
					? [...sec.querySelectorAll('a[href^="/shorts/"]')].filter(
							(e) =>
								e.offsetParent !== null &&
								e.getBoundingClientRect().height > 0,
						).length
					: 0;
				const normalRelated = sec
					? [
							...sec.querySelectorAll(
								"yt-lockup-view-model, ytd-compact-video-renderer",
							),
						].filter(
							(e) =>
								e.offsetParent !== null &&
								!e.querySelector('a[href^="/shorts/"]'),
						).length
					: 0;
				return { visibleShorts, normalRelated };
			});
			check(
				"デスクトップ再生ページ: 関連動画が維持され Shorts 表示 0",
				watchStats.visibleShorts === 0 && watchStats.normalRelated >= 5,
				JSON.stringify(watchStats),
			);
			await wPage.close();
		}

		// --- 5. Direct /shorts/ redirect, history.replace & /shortstories guard ---
		const shortPath = desktopStats.firstRealShortPath ?? "/shorts";
		const redirPage = await ctx.newPage();
		await redirPage
			.goto("https://example.com/", {
				waitUntil: "domcontentloaded",
				timeout: 15000,
			})
			.catch(() => {});
		await redirPage.goto(`https://www.youtube.com${shortPath}`, {
			waitUntil: "domcontentloaded",
			timeout: 25000,
		});
		await redirPage.waitForTimeout(3500);
		check(
			`デスクトップ直リンク ${shortPath} リダイレクト: www.youtube.com/ へ戻る`,
			redirPage.url() === "https://www.youtube.com/",
			redirPage.url(),
		);

		await redirPage
			.goBack({ waitUntil: "domcontentloaded", timeout: 15000 })
			.catch(() => {});
		await redirPage.waitForTimeout(1500);
		check(
			"history.replace: 戻るボタンで /shorts/ へ戻らない",
			!redirPage.url().includes("/shorts"),
			redirPage.url(),
		);

		await redirPage
			.goto("https://www.youtube.com/shortstories", {
				waitUntil: "domcontentloaded",
				timeout: 20000,
			})
			.catch(() => {});
		await redirPage.waitForTimeout(2000);
		check(
			"誤爆防止: /shortstories はリダイレクトしない",
			new URL(redirPage.url()).pathname.startsWith("/shortstories"),
			redirPage.url(),
		);
		await redirPage.close();

		// --- 6. Mobile m.youtube.com (search + pivot bar + mobile redirect) ---
		const mPage = await ctx.newPage();
		const cdp = await ctx.newCDPSession(mPage);
		await cdp.send("Emulation.setUserAgentOverride", {
			userAgent:
				"Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
		});
		await mPage.setViewportSize({ width: 390, height: 844 });

		await mPage.goto(
			`https://m.youtube.com/results?search_query=${encodeURIComponent("折り紙 作り方")}`,
			{ waitUntil: "domcontentloaded", timeout: 30000 },
		);
		await mPage.waitForTimeout(7000);

		const mobileStats = await mPage.evaluate(() => {
			const shortsLinks = [
				...document.querySelectorAll('a[href^="/shorts/"]'),
			];
			const visibleShorts = shortsLinks.filter(
				(el) =>
					el.offsetParent !== null &&
					el.getBoundingClientRect().height > 0,
			).length;
			const pivotShorts = document.querySelector(
				"ytm-pivot-bar-item-renderer:has(.pivot-shorts)",
			);
			const pivotHidden = pivotShorts
				? getComputedStyle(pivotShorts).display === "none"
				: null;
			const normalVideos = [
				...document.querySelectorAll("ytm-video-with-context-renderer"),
			].filter(
				(el) =>
					el.offsetParent !== null &&
					el.getBoundingClientRect().height > 0,
			).length;
			return {
				url: location.href,
				totalShortsLinks: shortsLinks.length,
				visibleShorts,
				pivotHidden,
				normalVideos,
			};
		});
		check(
			"モバイル m.youtube.com 検索: Shorts 非表示＆通常動画維持",
			mobileStats.url.startsWith("https://m.youtube.com/") &&
				mobileStats.visibleShorts === 0 &&
				mobileStats.normalVideos >= 2,
			JSON.stringify(mobileStats),
		);
		check(
			"モバイル下部タブ: ショートタブ非表示",
			mobileStats.pivotHidden === true,
			`pivotHidden=${mobileStats.pivotHidden}`,
		);

		await mPage.goto(`https://m.youtube.com${shortPath}`, {
			waitUntil: "domcontentloaded",
			timeout: 25000,
		});
		await mPage.waitForTimeout(3500);
		check(
			`モバイル直リンク ${shortPath} リダイレクト: m.youtube.com/ へ戻る`,
			mPage.url() === "https://m.youtube.com/",
			mPage.url(),
		);
		await mPage.close();
	} finally {
		await ctx.close().catch(() => {});
	}
} finally {
	if (tempExtractDir && existsSync(tempExtractDir)) {
		rmSync(tempExtractDir, { recursive: true, force: true });
	}
}

const failed = results.filter((r) => !r.pass);
console.log(
	`\n結果: ${results.length - failed.length}/${results.length} 件通過`,
);
if (failed.length > 0) process.exit(1);
