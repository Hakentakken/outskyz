import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile, access, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// Next's default responsive widths. Derivatives are built once and served as
// ordinary static files, with no request-time image service or usage charge.
const widths = [32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840];
const root = path.resolve("public");
const output = path.join(root, "_optimized");
const manifest = {};
const videoSizes = {};
await mkdir(output, { recursive: true });

async function visit(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (file === output) continue;
    if (entry.isDirectory()) {
      await visit(file);
    } else if (/\.mp4$/i.test(entry.name)) {
      const url = "/" + path.relative(root, file).split(path.sep).join("/");
      videoSizes[url] = (await stat(file)).size;
    } else if (/\.(png|jpe?g|webp|avif)$/i.test(entry.name)) {
      const source = await readFile(file);
      const hash = createHash("sha256").update(source).digest("hex").slice(0, 16);
      const url = "/" + path.relative(root, file).split(path.sep).join("/");
      manifest[url] = hash;
      for (const width of widths) {
        const target = path.join(output, `${hash}-${width}.webp`);
        try { await access(target); } catch {
          await sharp(source).rotate().resize({ width, withoutEnlargement: true })
            .webp({ quality: 80 }).toFile(target);
        }
      }
    }
  }
}

await visit(root);
await mkdir("src/generated", { recursive: true });
await writeFile("src/generated/image-manifest.json", JSON.stringify(manifest, null, 2) + "\n");
await writeFile("src/generated/video-sizes.json", JSON.stringify(videoSizes, null, 2) + "\n");
console.log(`Prepared responsive static images for ${Object.keys(manifest).length} source files.`);
