import path from "node:path";
import { loadRepoBlogPosts, validateRepoPost } from "../src/lib/blog/repo-posts";

function main() {
  const webRoot = path.resolve(process.cwd());
  const { posts, contentHash } = loadRepoBlogPosts(webRoot);

  if (!posts.length) {
    console.log("No Markdown posts found under web/content/posts.");
    return;
  }

  const errors: string[] = [];
  const seenSlugs = new Set<string>();

  for (const post of posts) {
    if (seenSlugs.has(post.slug)) {
      errors.push(`${post.fileName}: duplicate slug "${post.slug}".`);
    }
    seenSlugs.add(post.slug);
    errors.push(...validateRepoPost(post, webRoot));
  }

  if (errors.length) {
    console.error("Blog validation failed:");
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(`Validated ${posts.length} repo blog post(s) cleanly (hash: ${contentHash}).`);
}

main();
