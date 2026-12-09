import { Router } from "express";
import { sql } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { writeAudit } from "../lib/audit.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const locale = String(req.query.locale || "").trim();
  const q = String(req.query.q || "").trim();
  const like = q ? `%${q}%` : null;
  let posts;
  if (like && locale) {
    posts = await sql`
      SELECT * FROM posts
      WHERE locale = ${locale}
        AND (title ILIKE ${like} OR slug ILIKE ${like} OR excerpt ILIKE ${like})
      ORDER BY is_source DESC, published_at DESC NULLS LAST, updated_at DESC
    `;
  } else if (like) {
    posts = await sql`
      SELECT * FROM posts
      WHERE title ILIKE ${like} OR slug ILIKE ${like} OR excerpt ILIKE ${like}
      ORDER BY is_source DESC, published_at DESC NULLS LAST, updated_at DESC
    `;
  } else if (locale) {
    posts = await sql`
      SELECT * FROM posts WHERE locale = ${locale}
      ORDER BY is_source DESC, published_at DESC NULLS LAST, updated_at DESC
    `;
  } else {
    posts = await sql`
      SELECT * FROM posts
      ORDER BY is_source DESC, published_at DESC NULLS LAST, updated_at DESC
    `;
  }
  res.json({ posts });
});

router.get("/:id", requireAuth, async (req, res) => {
  const post = (await sql`SELECT * FROM posts WHERE id = ${req.params.id} LIMIT 1`)[0];
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json({ post });
});

router.post("/", requireAuth, async (req, res) => {
  const {
    slug,
    locale = "en",
    title,
    excerpt = "",
    body = "",
    featuredImage,
    status = "draft",
    publishedAt,
    seoTitle,
    seoDescription,
    translationOf = null,
  } = req.body || {};
  if (!slug || !title) return res.status(400).json({ error: "slug and title are required" });
  const sourceId = translationOf || null;
  const isSource = !sourceId;
  const rows = await sql`
    INSERT INTO posts (
      slug, locale, title, excerpt, body, featured_image, status, published_at,
      seo_title, seo_description, translation_of, is_source
    ) VALUES (
      ${slug}, ${locale}, ${title}, ${excerpt}, ${body}, ${featuredImage || null}, ${status},
      ${publishedAt ? new Date(publishedAt) : null}, ${seoTitle || title}, ${seoDescription || ""},
      ${sourceId}, ${isSource}
    )
    RETURNING *
  `;
  await writeAudit({
    entityType: "post",
    entityId: rows[0].id,
    action: "create",
    summary: `Created post “${title}”`,
    meta: { locale, status },
    actor: req.admin,
  });
  res.status(201).json({ post: rows[0] });
});

router.patch("/:id", requireAuth, async (req, res) => {
  const current = (await sql`SELECT * FROM posts WHERE id = ${req.params.id} LIMIT 1`)[0];
  if (!current) return res.status(404).json({ error: "Post not found" });
  const next = {
    slug: req.body.slug ?? current.slug,
    locale: req.body.locale ?? current.locale,
    title: req.body.title ?? current.title,
    excerpt: req.body.excerpt ?? current.excerpt,
    body: req.body.body ?? current.body,
    featured_image: req.body.featuredImage ?? current.featured_image,
    status: req.body.status ?? current.status,
    published_at: req.body.publishedAt ? new Date(req.body.publishedAt) : current.published_at,
    seo_title: req.body.seoTitle ?? current.seo_title,
    seo_description: req.body.seoDescription ?? current.seo_description,
    translation_of:
      req.body.translationOf === undefined ? current.translation_of : req.body.translationOf || null,
  };
  next.is_source = !next.translation_of;
  const rows = await sql`
    UPDATE posts SET
      slug = ${next.slug},
      locale = ${next.locale},
      title = ${next.title},
      excerpt = ${next.excerpt},
      body = ${next.body},
      featured_image = ${next.featured_image},
      status = ${next.status},
      published_at = ${next.published_at},
      seo_title = ${next.seo_title},
      seo_description = ${next.seo_description},
      translation_of = ${next.translation_of},
      is_source = ${next.is_source},
      updated_at = now()
    WHERE id = ${req.params.id}
    RETURNING *
  `;
  await writeAudit({
    entityType: "post",
    entityId: rows[0].id,
    action: "update",
    summary: `Updated post “${rows[0].title}”`,
    meta: { locale: rows[0].locale, status: rows[0].status },
    actor: req.admin,
  });
  res.json({ post: rows[0] });
});

router.delete("/:id", requireAuth, async (req, res) => {
  const current = (await sql`SELECT * FROM posts WHERE id = ${req.params.id} LIMIT 1`)[0];
  await sql`DELETE FROM posts WHERE id = ${req.params.id}`;
  if (current) {
    await writeAudit({
      entityType: "post",
      entityId: current.id,
      action: "delete",
      summary: `Deleted post “${current.title}”`,
      meta: { locale: current.locale },
      actor: req.admin,
    });
  }
  res.json({ ok: true });
});

export default router;
