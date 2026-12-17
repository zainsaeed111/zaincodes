import fs from "node:fs";
import path from "node:path";
import { loadRepoBlogPosts, validateRepoPost } from "../src/lib/blog/repo-posts";
import { syncRepoPostsNow } from "../src/db/client";

async function main() {
  const webRoot = path.resolve(process.cwd());
  const envLocalPath = path.join(webRoot, ".env.local");
  if (fs.existsSync(envLocalPath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(envLocalPath);
  }

  const force = process.argv.includes("--force");
  const { posts } = loadRepoBlogPosts(webRoot);

  const errors = posts.flatMap((post) => validateRepoPost(post, webRoot));
  if (errors.length) {
    console.error("Refusing to sync invalid blog posts:");
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  const result = await syncRepoPostsNow(force);
  if (result.skipped) {
    console.log(`Repo blog posts already in sync (hash: ${result.contentHash}).`);
  } else {
    console.log(`Synced ${result.syncedCount} repo blog post(s) to database (hash: ${result.contentHash}).`);
  }
}

main().catch((err) => {
  console.error("Failed to sync repo blog posts:", err);
  process.exit(1);
});
