/**
 * Build a Chrome Web Store upload ZIP containing only dist/ contents
 * (with manifest.json at the archive root).
 *
 *   npm run build && npm run zip
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const DIST = join(root, "dist");
const OUT_DIR = join(root, "release");

const manifestPath = join(DIST, "manifest.json");
if (!existsSync(manifestPath)) {
	console.error(
		"dist/manifest.json がありません。先に npm run build を実行してください。",
	);
	process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const zipName = `NoYouTubeShorts-${manifest.version}.zip`;
const zipPath = join(OUT_DIR, zipName);

mkdirSync(OUT_DIR, { recursive: true });
if (existsSync(zipPath)) rmSync(zipPath);

if (process.platform === "win32") {
	// Write entries explicitly with POSIX forward slashes ('/') so Linux-based
	// Chrome Web Store unpackers never misread Windows backslashes as filenames.
	const ps = [
		"Add-Type -AssemblyName System.IO.Compression",
		"Add-Type -AssemblyName System.IO.Compression.FileSystem",
		`$src = (Resolve-Path '${DIST.replace(/'/g, "''")}').Path`,
		`$zip = [System.IO.Compression.ZipFile]::Open('${zipPath.replace(/'/g, "''")}', [System.IO.Compression.ZipArchiveMode]::Create)`,
		"try {",
		"  Get-ChildItem -Path $src -Recurse -File | Sort-Object FullName | ForEach-Object {",
		"    $rel = $_.FullName.Substring($src.Length + 1).Replace('\\', '/')",
		"    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null",
		"  }",
		"} finally { $zip.Dispose() }",
		`$r = [System.IO.Compression.ZipFile]::OpenRead('${zipPath.replace(/'/g, "''")}')`,
		"$r.Entries | ForEach-Object { Write-Output $_.FullName }",
		"$r.Dispose()",
	].join("; ");
	const out = execFileSync("powershell.exe", ["-NoProfile", "-Command", ps], {
		encoding: "utf8",
	});
	console.log(`作成完了: ${zipPath}\n--- ZIP 内ファイル ---\n${out.trim()}`);
} else {
	execFileSync("zip", ["-r", "-9", zipPath, "."], {
		cwd: DIST,
		stdio: "inherit",
	});
	console.log(`作成完了: ${zipPath}`);
}
