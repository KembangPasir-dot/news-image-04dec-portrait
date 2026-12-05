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
const outPath = join(outDir, "entry.png");
copyFileSync(src, outPath);
// Validate the copy: the output must be a complete PNG identical in size
// to the source, with the full 8-byte PNG signature intact.
const outBuf = readFileSync(outPath);
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (outBuf.length !== buf.length) {
  console.error(`error: entry.png is ${outBuf.length} bytes, expected ${buf.length} (source size)`);
  process.exit(1);
}
if (outBuf.length < 8 || !outBuf.subarray(0, 8).equals(pngSignature)) {
  console.error("error: entry.png does not start with the PNG signature");
  process.exit(1);
}
console.log(`verified entry.png: PNG signature OK, ${outBuf.length} bytes, matches source`);
