import { Router } from "express";
import { sql } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const q = String(req.query.q || "").trim();
  const locale = String(req.query.locale || "").trim();
  const like = q ? `%${q}%` : null;

  let pages;
  if (like && locale) {
    pages = await sql`
      SELECT p.*,
        (SELECT COUNT(*)::int FROM page_sections s WHERE s.page_id = p.id) AS section_count,
        src.title AS source_title,
        src.locale AS source_locale
      FROM pages p
      LEFT JOIN pages src ON src.id = p.translation_of
      WHERE (p.title ILIKE ${like} OR p.route ILIKE ${like} OR p.slug ILIKE ${like})
        AND p.locale = ${locale}
      ORDER BY p.is_source DESC, p.slug, p.locale
    `;
  } else if (like) {
    pages = await sql`
      SELECT p.*,
        (SELECT COUNT(*)::int FROM page_sections s WHERE s.page_id = p.id) AS section_count,
        src.title AS source_title,
        src.locale AS source_locale
      FROM pages p
      LEFT JOIN pages src ON src.id = p.translation_of
      WHERE p.title ILIKE ${like} OR p.route ILIKE ${like} OR p.slug ILIKE ${like}
      ORDER BY p.is_source DESC, p.slug, p.locale
    `;
  } else if (locale) {
    pages = await sql`
      SELECT p.*,
        (SELECT COUNT(*)::int FROM page_sections s WHERE s.page_id = p.id) AS section_count,
        src.title AS source_title,
        src.locale AS source_locale
      FROM pages p
      LEFT JOIN pages src ON src.id = p.translation_of
      WHERE p.locale = ${locale}
      ORDER BY p.is_source DESC, p.slug, p.locale
    `;
  } else {
    pages = await sql`
      SELECT p.*,
        (SELECT COUNT(*)::int FROM page_sections s WHERE s.page_id = p.id) AS section_count,
        src.title AS source_title,
        src.locale AS source_locale,
        COALESCE(p.translation_of, p.id) AS translation_group
      FROM pages p
      LEFT JOIN pages src ON src.id = p.translation_of
      ORDER BY COALESCE(p.translation_of, p.id), CASE WHEN p.locale = 'en' THEN 0 ELSE 1 END, p.locale
    `;
  }
  res.json({ pages });
});

router.get("/:id", requireAuth, async (req, res) => {
  const pages = await sql`SELECT * FROM pages WHERE id = ${req.params.id} LIMIT 1`;
  const page = pages[0];
  if (!page) return res.status(404).json({ error: "Page not found" });
  const sections = await sql`
    SELECT * FROM page_sections
    WHERE page_id = ${page.id}
    ORDER BY sort_order, created_at
  `;
  const faqs = await sql`
    SELECT * FROM faqs WHERE page_id = ${page.id} ORDER BY sort_order
  `;
  const rootId = page.translation_of || page.id;
  const translations = await sql`
    SELECT id, locale, title, route, is_source, translation_of, slug
    FROM pages
    WHERE id = ${rootId} OR translation_of = ${rootId}
    ORDER BY CASE WHEN locale = 'en' THEN 0 ELSE 1 END, locale
  `;
  res.json({ page, sections, faqs, translations });
});

router.post("/", requireAuth, async (req, res) => {
  const {
    slug,
    locale = "en",
    route,
    title,
    status = "draft",
    seoTitle,
    seoDescription,
    translationOf = null,
    isSource = !translationOf,
  } = req.body || {};
  if (!slug || !route || !title) {
    return res.status(400).json({ error: "slug, route and title are required" });
  }
  const rows = await sql`
    INSERT INTO pages (
      slug, locale, route, title, status, seo_title, seo_description, translation_of, is_source
    )
    VALUES (
      ${slug}, ${locale}, ${route}, ${title}, ${status},
      ${seoTitle || title}, ${seoDescription || ""}, ${translationOf}, ${Boolean(isSource)}
    )
    RETURNING *
  `;
  res.status(201).json({ page: rows[0] });
});

router.patch("/:id", requireAuth, async (req, res) => {
  const current = (await sql`SELECT * FROM pages WHERE id = ${req.params.id} LIMIT 1`)[0];
  if (!current) return res.status(404).json({ error: "Page not found" });
  const next = {
    title: req.body.title ?? current.title,
    slug: req.body.slug ?? current.slug,
    locale: req.body.locale ?? current.locale,
    route: req.body.route ?? current.route,
    status: req.body.status ?? current.status,
    seo_title: req.body.seoTitle ?? current.seo_title,
    seo_description: req.body.seoDescription ?? current.seo_description,
    translation_of: req.body.translationOf === undefined ? current.translation_of : req.body.translationOf,
    is_source: req.body.isSource === undefined ? current.is_source : Boolean(req.body.isSource),
  };
  const rows = await sql`
    UPDATE pages SET
      title = ${next.title},
      slug = ${next.slug},
      locale = ${next.locale},
      route = ${next.route},
      status = ${next.status},
      seo_title = ${next.seo_title},
      seo_description = ${next.seo_description},
      translation_of = ${next.translation_of},
      is_source = ${next.is_source},
      updated_at = now()
    WHERE id = ${req.params.id}
    RETURNING *
  `;
  res.json({ page: rows[0] });
});

router.patch("/:id/overrides", requireAuth, async (req, res) => {
  const current = (await sql`SELECT * FROM pages WHERE id = ${req.params.id} LIMIT 1`)[0];
  if (!current) return res.status(404).json({ error: "Page not found" });

  const key = req.body?.key;
  if (!key) return res.status(400).json({ error: "key is required" });

  const next = {
    ...(current.content_overrides || {}),
    [key]: {
      type: req.body.type || "text",
      value: req.body.value,
    },
  };

  const rows = await sql`
    UPDATE pages SET
      content_overrides = ${JSON.stringify(next)}::jsonb,
      updated_at = now()
    WHERE id = ${req.params.id}
    RETURNING *
  `;
  res.json({ page: rows[0] });
});

export default router;
