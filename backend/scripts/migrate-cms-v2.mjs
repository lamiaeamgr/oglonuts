import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();

await client.query(`
  ALTER TABLE pages
    ADD COLUMN IF NOT EXISTS translation_of UUID REFERENCES pages(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS is_source BOOLEAN NOT NULL DEFAULT true;

  ALTER TABLE page_sections
    ADD COLUMN IF NOT EXISTS block_description TEXT NOT NULL DEFAULT '';

  ALTER TABLE posts
    ADD COLUMN IF NOT EXISTS translation_of UUID REFERENCES posts(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS is_source BOOLEAN NOT NULL DEFAULT true;

  ALTER TABLE faqs
    ADD COLUMN IF NOT EXISTS translation_of UUID REFERENCES faqs(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS is_source BOOLEAN NOT NULL DEFAULT true;

  UPDATE page_sections
  SET block_description = label
  WHERE block_description IS NULL OR block_description = '';
`);

// Link translations by slug: prefer EN as source.
const pages = (await client.query(`SELECT id, slug, locale FROM pages ORDER BY locale`)).rows;
const bySlug = new Map();
for (const page of pages) {
  if (!bySlug.has(page.slug)) bySlug.set(page.slug, []);
  bySlug.get(page.slug).push(page);
}
for (const group of bySlug.values()) {
  const source = group.find((p) => p.locale === "en") || group[0];
  for (const page of group) {
    if (page.id === source.id) {
      await client.query(`UPDATE pages SET is_source = true, translation_of = NULL WHERE id = $1`, [page.id]);
    } else {
      await client.query(
        `UPDATE pages SET is_source = false, translation_of = $2 WHERE id = $1`,
        [page.id, source.id],
      );
    }
  }
}

const posts = (await client.query(`SELECT id, slug, locale FROM posts ORDER BY locale`)).rows;
const postsBySlug = new Map();
for (const post of posts) {
  if (!postsBySlug.has(post.slug)) postsBySlug.set(post.slug, []);
  postsBySlug.get(post.slug).push(post);
}
for (const group of postsBySlug.values()) {
  const source = group.find((p) => p.locale === "en") || group[0];
  for (const post of group) {
    if (post.id === source.id) {
      await client.query(`UPDATE posts SET is_source = true, translation_of = NULL WHERE id = $1`, [post.id]);
    } else {
      await client.query(
        `UPDATE posts SET is_source = false, translation_of = $2 WHERE id = $1`,
        [post.id, source.id],
      );
    }
  }
}

await client.end();
console.log("CMS v2 migration complete (translations + block_description).");
