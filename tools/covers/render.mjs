// Renders the placeholder project covers in this folder to public/work/*.webp using headless Chrome.
// Set CHROME_PATH if Chrome is not in the default location for your system.
import { execFile } from "node:child_process";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const here = fileURLToPath(new URL(".", import.meta.url));
const output = fileURLToPath(new URL("../../public/work/", import.meta.url));
const chrome =
  process.env.CHROME_PATH ??
  {
    win32: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  }[process.platform] ??
  "google-chrome";

const temp = await mkdtemp(join(tmpdir(), "covers-"));
try {
  for (const file of (await readdir(here)).filter((f) => f.endsWith(".html"))) {
    const name = basename(file, ".html");
    const shot = join(temp, `${name}.png`);
    await promisify(execFile)(chrome, [
      "--headless=new",
      "--hide-scrollbars",
      "--window-size=1600,1000",
      `--user-data-dir=${join(temp, "profile")}`,
      `--screenshot=${shot}`,
      pathToFileURL(join(here, file)).href,
    ]);
    await sharp(shot)
      .webp({ quality: 88 })
      .toFile(join(output, `${name}.webp`));
    console.log(`public/work/${name}.webp`);
  }
} finally {
  await rm(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
