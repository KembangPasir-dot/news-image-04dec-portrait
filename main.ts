// The World in One Day — Friday 4 December 2026 (portrait, 25 stories).
// Copies the pre-built front_page.png to the output directory as entry.png.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "front_page.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  console.error("MAKEFUN_OUTPUT_DIR is not set");
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
const buf = readFileSync(src);
if (buf.length > 1024 * 1024) {
  console.error(`warning: front_page.png is ${buf.length} bytes, over the 1 MiB limit`);
}
if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) {
  console.error("warning: front_page.png does not look like a PNG");
} else {
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width > 1024 || height > 1024) {
    console.error(`warning: front_page.png is ${width}x${height}, over the 1024x1024 limit`);
  }
  console.log(`copied front_page.png (${buf.length} bytes, ${width}x${height})`);
}
copyFileSync(src, join(outDir, "entry.png"));
