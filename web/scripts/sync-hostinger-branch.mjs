/**
 * Sync the web/ subdirectory onto a root-level `hostinger` Git branch so
 * Hostinger's GitHub Next.js importer finds package.json cleanly at `/`,
 * while main/feature branches keep the existing monorepo layout for Vercel.
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..", "..");

function git(args, opts = {}) {
  return execFileSync("git", args, {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: opts.inherit ? "inherit" : ["ignore", "pipe", "pipe"],
  });
}

const shouldPush = process.argv.includes("--push");
const dirty = git(["status", "--porcelain", "--", "web"]).trim();
if (dirty) {
  console.warn("Note: uncommitted changes exist under web/; git subtree split uses committed HEAD.");
}

const splitSha = git(["subtree", "split", "--prefix=web", "HEAD"]).trim();
if (!/^[0-9a-f]{40}$/i.test(splitSha)) {
  throw new Error(`Unexpected subtree SHA: "${splitSha}"`);
}

git(["branch", "-f", "hostinger", splitSha]);
console.log(`Updated local branch "hostinger" -> ${splitSha.slice(0, 7)} (web/ at repo root)`);

if (shouldPush) {
  git(["push", "origin", "hostinger", "--force"], { inherit: true });
  console.log("Pushed origin/hostinger for Hostinger Git deploy.");
}
