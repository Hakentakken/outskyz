import { spawnSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const IGNORED_DIRECTORIES = new Set([
  ".agents",
  ".aws",
  ".codex",
  ".git",
  ".next",
  ".turbo",
  ".vercel",
  ".wrangler",
  ".crew-build",
  "coverage",
  "dist",
  "node_modules",
]);

const TEXT_EXTENSIONS = new Set([
  ".cjs",
  ".css",
  ".html",
  ".js",
  ".json",
  ".jsx",
  ".md",
  ".mjs",
  ".scss",
  ".svg",
  ".ts",
  ".tsx",
  ".yaml",
  ".yml",
]);

const STOP_WORDS = new Set([
  "about", "after", "also", "change", "from", "have", "into", "make",
  "please", "project", "should", "that", "them", "their", "this", "with",
]);
const MAX_CONTEXT_CHARS = 30_000;
const MAX_PATCH_CHARS = 80_000;

interface WorkspaceFile {
  path: string;
  content: string;
  score: number;
}

export async function buildWorkspaceContext(
  goal: string,
  prioritizePaths: string[] = [],
): Promise<string> {
  const root = process.cwd();
  const relativePaths: string[] = [];

  async function visit(directory: string, depth: number): Promise<void> {
    if (depth > 8 || relativePaths.length >= 1200) return;

    let entries;
    try {
      entries = await readdir(directory, { withFileTypes: true });
    } catch {
      return;
    }

    entries.sort((left, right) => left.name.localeCompare(right.name));
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const fullPath = path.join(directory, entry.name);
      const relativePath = path.relative(root, fullPath).replaceAll(path.sep, "/");

      if (entry.isDirectory()) {
        if (
          IGNORED_DIRECTORIES.has(entry.name) ||
          entry.name.startsWith(".env")
        ) continue;
        await visit(fullPath, depth + 1);
        continue;
      }

      if (!entry.isFile() || entry.name.startsWith(".env")) continue;
      if (!TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) continue;
      relativePaths.push(relativePath);
    }
  }

  await visit(root, 0);

  const terms = [...new Set(
    goal.toLowerCase().match(/[a-z0-9-]{4,}/g) ?? [],
  )].filter((term) => !STOP_WORDS.has(term));
  const prioritized = new Set(prioritizePaths.map((item) => item.replaceAll("\\", "/")));
  const files: WorkspaceFile[] = [];

  for (const relativePath of relativePaths) {
    const basename = path.posix.basename(relativePath).toLowerCase();
    if (basename.startsWith(".env")) continue;

    let content: string;
    try {
      content = await readFile(path.join(root, relativePath), "utf8");
    } catch {
      continue;
    }
    if (content.includes("\u0000") || content.length > 220_000) continue;

    const searchable = `${relativePath}\n${content}`.toLowerCase();
    const score = terms.reduce((total, term) => {
      if (relativePath.toLowerCase().includes(term)) return total + 4;
      return total + (searchable.includes(term) ? 1 : 0);
    }, prioritized.has(relativePath) ? 100 : 0);
    if (score > 0) files.push({ path: relativePath, content, score });
  }

  files.sort((left, right) => right.score - left.score || left.path.localeCompare(right.path));
  const tree = relativePaths.slice(0, 280).join("\n");
  const sections = [`Project file map (partial):\n${tree}`];
  let remaining = MAX_CONTEXT_CHARS;

  for (const file of files) {
    if (remaining <= 0) break;
    const header = `\n\n--- ${file.path} ---\n`;
    const available = remaining - header.length;
    if (available <= 0) break;
    const excerpt = file.content.slice(0, available);
    sections.push(header + excerpt);
    remaining -= header.length + excerpt.length;
  }

  return sections.join("");
}

export function applyWorkspacePatch(response: string): string[] {
  const patchStart = response.indexOf("diff --git ");
  if (patchStart < 0) {
    if (/^\s*NO_CHANGE\s*$/i.test(response)) return [];
    throw new Error("The agent did not return a unified diff. No files were changed.");
  }

  let patch = response.slice(patchStart).trim();
  const closingFence = patch.indexOf("\n```");
  if (closingFence >= 0) patch = patch.slice(0, closingFence).trim();
  if (patch.length > MAX_PATCH_CHARS) {
    throw new Error("The proposed patch is too large. No files were changed.");
  }
  if (patch.includes("GIT binary patch") || /^deleted file mode /m.test(patch) || /^\+\+\+ \/dev\/null$/m.test(patch)) {
    throw new Error("Binary files and file deletions are not allowed in crew patches.");
  }

  const headers = [...patch.matchAll(/^diff --git a\/(.+) b\/(.+)$/gm)];
  if (!headers.length) throw new Error("The agent returned a malformed diff. No files were changed.");

  const changedPaths = new Set<string>();
  for (const header of headers) {
    for (const rawPath of [header[1], header[2]]) {
      const safePath = assertWorkspacePath(rawPath);
      changedPaths.add(safePath);
    }
  }

  const check = spawnSync("git", ["apply", "--check", "--whitespace=nowarn", "-"], {
    cwd: process.cwd(),
    encoding: "utf8",
    input: patch,
    maxBuffer: 1_000_000,
    windowsHide: true,
  });
  if (check.error) throw new Error(`Could not validate the agent patch: ${check.error.message}`);
  if (check.status !== 0) {
    const detail = (check.stderr || check.stdout || "patch did not apply cleanly").trim();
    throw new Error(`Patch validation failed; no files were changed. ${detail}`);
  }

  const applied = spawnSync("git", ["apply", "--whitespace=nowarn", "-"], {
    cwd: process.cwd(),
    encoding: "utf8",
    input: patch,
    maxBuffer: 1_000_000,
    windowsHide: true,
  });
  if (applied.error) throw new Error(`Could not apply the agent patch: ${applied.error.message}`);
  if (applied.status !== 0) {
    const detail = (applied.stderr || applied.stdout || "git apply failed").trim();
    throw new Error(`Patch application failed. ${detail}`);
  }

  return [...changedPaths].sort();
}

function assertWorkspacePath(rawPath: string): string {
  const normalized = rawPath.replaceAll("\\", "/");
  const parts = normalized.split("/");
  const firstPart = parts[0]?.toLowerCase() ?? "";

  if (
    !normalized ||
    normalized.startsWith("/") ||
    /^[a-z]:/i.test(normalized) ||
    parts.some((part) => part === ".." || part === ".") ||
    firstPart === ".git" ||
    firstPart === "node_modules" ||
    firstPart === ".next" ||
    firstPart === ".crew-build" ||
    parts.some((part) => part.toLowerCase().startsWith(".env"))
  ) {
    throw new Error(`The agent patch targets a protected path (${rawPath}). No files were changed.`);
  }

  return normalized;
}
