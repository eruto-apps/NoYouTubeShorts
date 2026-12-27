/**
 * Render assets/icon.svg to the PNG sizes the Chrome Web Store and the browser
 * chrome expect, into public/icons/.
 *
 * Uses the globally installed Playwright rather than adding an image dependency
 * to the extension: this runs by hand when the artwork changes, not on build.
 *
 *   node scripts/make-icons.mjs
 */
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const OUT_DIR = join(root, "public", "icons");
const SIZES = [
	{ size: 16, padRatio: 0 },
	{ size: 32, padRatio: 0 },
	{ size: 48, padRatio: 0 },
	// Chrome Web Store recommends 96x96 artwork inside a 128x128 canvas
	// (16px transparent padding per side = 12.5% on each edge).
	{ size: 128, padRatio: 0.125 },
];

const npmBin = process.platform === "win32" ? "npm.cmd" : "npm";
const globalRoot = execSync(`${npmBin} root -g`).toString().trim();
// Playwright ships CommonJS, and ESM cannot import a directory, so pull it
// in through createRequire rather than a dynamic import.
const { chromium } = createRequire(import.meta.url)(
	join(globalRoot, "playwright"),
);

const svg = readFileSync(join(root, "assets", "icon.svg"), "utf8");

mkdirSync(OUT_DIR, { recursive: true });

const browser = await chromium.launch();
for (const { size, padRatio } of SIZES) {
	const pad = Math.round(size * padRatio);
	const inner = size - pad * 2;
	const page = await browser.newPage({
		viewport: { width: size, height: size },
		deviceScaleFactor: 1,
	});
	// A transparent page so the icon's own rounded corners (and the 128px store
	// padding) stay transparent.
	await page.setContent(
		`<!doctype html><meta charset="utf-8">
		 <style>html,body{margin:0;padding:0;width:${size}px;height:${size}px;background:transparent;display:flex;align-items:center;justify-content:center}
		 svg{display:block;width:${inner}px;height:${inner}px}</style>${svg}`,
	);
	const buffer = await page.screenshot({ omitBackground: true });
	writeFileSync(join(OUT_DIR, `icon-${size}.png`), buffer);
	console.log(`  icon-${size}.png (${inner}px artwork, ${pad}px pad)`);
	await page.close();
}
await browser.close();
console.log(`書き出し先: ${OUT_DIR}`);
