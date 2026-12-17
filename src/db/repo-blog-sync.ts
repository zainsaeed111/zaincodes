import { loadRepoBlogPosts, type RepoBlogPost } from "@/lib/blog/repo-posts";
import { slugify } from "@/lib/blog/sanitize";
import type { SpecMigrator } from "./spec-sync";

function resolvePublishedAt(post: RepoBlogPost): string | null {
  if (post.status !== "published") return null;
  if (post.publishedAt) {
    const parsed = new Date(post.publishedAt);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }
  return null;
}

async function syncPostTags(client: SpecMigrator, postId: number, tags: string[]) {
  await client.query("DELETE FROM blog_post_tags WHERE post_id = $1", [postId]);

  const seen = new Set<string>();
  for (const rawName of tags) {
    const name = rawName.trim();
    const tagSlug = slugify(name);
    if (!name || !tagSlug || seen.has(tagSlug)) continue;
    seen.add(tagSlug);

    await client.query(
      `INSERT INTO blog_tags (slug, name)
       SELECT $1, $2 WHERE NOT EXISTS (SELECT 1 FROM blog_tags WHERE slug = $1)`,
      [tagSlug, name],
    );
    const tagRow = await client.query<{ id: number }>("SELECT id FROM blog_tags WHERE slug = $1 LIMIT 1", [tagSlug]);
    const tagId = tagRow.rows[0]?.id;
    if (tagId) {
      await client.query(
        `INSERT INTO blog_post_tags (post_id, tag_id)
         SELECT $1, $2 WHERE NOT EXISTS (SELECT 1 FROM blog_post_tags WHERE post_id = $1 AND tag_id = $2)`,
        [postId, tagId],
      );
    }
  }
}

async function upsertSingleRepoPost(client: SpecMigrator, post: RepoBlogPost) {
  const catRes = await client.query<{ id: number }>(
    "SELECT id FROM blog_categories WHERE slug = $1 LIMIT 1",
    [post.categorySlug],
  );
  const categoryId = catRes.rows[0]?.id ?? null;
  const publishedAtIso = resolvePublishedAt(post);

  const existing = await client.query<{ id: number; content_version: number }>(
    "SELECT id, content_version FROM blog_posts WHERE slug = $1 LIMIT 1",
    [post.slug],
  );

  let postId: number | undefined;

  if (!existing.rows.length) {
    const inserted = await client.query<{ id: number }>(
      `INSERT INTO blog_posts (
        slug, title, excerpt, body, body_html, featured_image_url, featured_image_alt,
        category_id, status, seo_title, seo_description, canonical_url, og_image_url,
        author_name, author_bio, reading_minutes, content_version, published_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12, $13,
        $14, $15, $16, 1, COALESCE($17::timestamptz, CASE WHEN $9 = 'published' THEN NOW() ELSE NULL END)
      ) ON CONFLICT (slug) DO NOTHING RETURNING id`,
      [
        post.slug,
        post.title,
        post.excerpt,
        post.plainBody,
        post.bodyHtml,
        post.featuredImageUrl,
        post.featuredImageAlt,
        categoryId,
        post.status,
        post.seoTitle,
        post.seoDescription,
        `/blog/${post.slug}`,
        post.featuredImageUrl,
        post.authorName,
        post.authorBio,
        post.readingMinutes,
        publishedAtIso,
      ],
    );
    postId = inserted.rows[0]?.id;
  } else {
    const row = existing.rows[0];
    // Never overwrite articles that were manually edited in /admin (content_version > 1).
    if (Number(row.content_version) > 1) return;

    await client.query(
      `UPDATE blog_posts
       SET title = $2,
           excerpt = $3,
           body = $4,
           body_html = $5,
           featured_image_url = $6,
           featured_image_alt = $7,
           category_id = $8,
           status = $9,
           seo_title = $10,
           seo_description = $11,
           canonical_url = $12,
           og_image_url = $13,
           author_name = $14,
           author_bio = $15,
           reading_minutes = $16,
           published_at = COALESCE($17::timestamptz, published_at, CASE WHEN $9 = 'published' THEN NOW() ELSE NULL END),
           updated_at = NOW()
       WHERE id = $1 AND content_version = 1`,
      [
        row.id,
        post.title,
        post.excerpt,
        post.plainBody,
        post.bodyHtml,
        post.featuredImageUrl,
        post.featuredImageAlt,
        categoryId,
        post.status,
        post.seoTitle,
        post.seoDescription,
        `/blog/${post.slug}`,
        post.featuredImageUrl,
        post.authorName,
        post.authorBio,
        post.readingMinutes,
        publishedAtIso,
      ],
    );
    postId = row.id;
  }

  if (!postId) return;

  await syncPostTags(client, postId, post.tags);

  const hasRev = await client.query<{ id: number }>(
    "SELECT id FROM blog_post_revisions WHERE post_id = $1 AND version = 1 LIMIT 1",
    [postId],
  );
  if (!hasRev.rows.length) {
    await client.query(
      `INSERT INTO blog_post_revisions (post_id, version, title, slug, excerpt, body_html, meta)
       VALUES ($1, 1, $2, $3, $4, $5, $6::jsonb)`,
      [
        postId,
        post.title,
        post.slug,
        post.excerpt,
        post.bodyHtml,
        JSON.stringify({ seoTitle: post.seoTitle, seoDescription: post.seoDescription }),
      ],
    );
  }
}

/**
 * Sync repository-authored Markdown posts from `web/content/posts/*.md` into Postgres.
 * Uses a content hash in `schema_migrations` so unchanged builds exit in one fast query.
 */
export async function syncRepoBlogPosts(
  client: SpecMigrator,
  webRoot: string,
  options: { force?: boolean } = {},
): Promise<{ contentHash: string; syncedCount: number; skipped: boolean }> {
  const { posts, contentHash } = loadRepoBlogPosts(webRoot);
  if (!posts.length) {
    return { contentHash, syncedCount: 0, skipped: true };
  }

  if (!options.force) {
    const existingHash = await client.query<{ version: string }>(
      "SELECT version FROM schema_migrations WHERE version = $1",
      [contentHash],
    );
    if (existingHash.rows.length) {
      return { contentHash, syncedCount: 0, skipped: true };
    }
  }

  for (const post of posts) {
    await upsertSingleRepoPost(client, post);
  }

  await client.query(
    `INSERT INTO schema_migrations (version)
     SELECT $1 WHERE NOT EXISTS (SELECT 1 FROM schema_migrations WHERE version = $1)`,
    [contentHash],
  );

  return { contentHash, syncedCount: posts.length, skipped: false };
}
