import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

// One-time media preparation, not part of CI. Put the six original Drive
// downloads in the input directory as clip-1.mp4 through clip-6.mp4.
const input = path.resolve(process.argv.slice(2).find((arg) => !arg.startsWith("--")) || ".migration/documentary");
const output = path.resolve("public/resources/documentary");
const ids = [
  "16gNWxruU28h3F-3J_aJ0KDWlbmdv9xfe",
  "1JtVrIjJP62j6TbprQVlnbGRwnUDrkio5",
  "1e4wcJApLpnwBhqiU_z6RGHXtzs2KQkLB",
  "1tkY1E47dJCPbigkRnNGKIL36MY4CAXSf",
  "1dp6qbifvEy9w0TRrCW2lwymiAfZz0R7W",
  "1pWcwDvtTgiEnBW4DlpWfPnzppYED5td2",
];
mkdirSync(output, { recursive: true });
const clips = [];
for (const [index, id] of ids.entries()) {
  const existing = process.argv.includes("--resume") && readdirSync(output)
    .find((name) => name.startsWith(`chapter-${index + 1}-`) && name.endsWith(".mp4"));
  if (existing) {
    clips.push({ id, src: `/resources/documentary/${existing}` });
    continue;
  }
  const source = path.join(input, `clip-${index + 1}.mp4`);
  const temporary = path.join(input, `encoded-${index + 1}.mp4`);
  execFileSync("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y", "-i", source,
    "-vf", "scale=w='min(1280,iw)':h=-2", "-c:v", "libx264",
    "-preset", "medium", "-crf", "23", "-maxrate", "2400k", "-bufsize", "4800k", "-threads", "4",
    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
    "-movflags", "+faststart", temporary,
  ], { stdio: "inherit" });
  const bytes = statSync(temporary).size;
  if (bytes >= 25 * 1024 * 1024) throw new Error(`Clip ${index + 1} exceeds Cloudflare's asset limit.`);
  const hash = createHash("sha256").update(readFileSync(temporary)).digest("hex").slice(0, 12);
  const name = `chapter-${index + 1}-${hash}.mp4`;
  renameSync(temporary, path.join(output, name));
  clips.push({ id, src: `/resources/documentary/${name}` });
  console.log(`Chapter ${index + 1}: ${(bytes / 1024 / 1024).toFixed(2)} MiB`);
}
writeFileSync("src/config/documentary.json", JSON.stringify(clips, null, 2) + "\n");
