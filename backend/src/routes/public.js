import { Router } from "express";
import { sql } from "../db.js";

const router = Router();

function normalizeRoute(route = "/") {
  if (!route || route === "/") return "/";
  return String(route).replace(/\/$/, "");
}

router.get("/pages", async (_req, res) => {
  const pages = await sql`
    SELECT id, slug, locale, route, title, seo_title, seo_description, updated_at
    FROM pages
    WHERE status = 'published'
    ORDER BY locale, route
  `;
  res.json({ pages });
});

router.get("/pages/by-route", async (req, res) => {
  const route = normalizeRoute(req.query.route || "/");
  const page = (
    await sql`SELECT * FROM pages WHERE route = ${route} AND status = 'published' LIMIT 1`
  )[0];
  if (!page) return res.status(404).json({ error: "Page not found" });
  const sections = await sql`
    SELECT id, section_key, label, section_type, sort_order, content, is_visible
    FROM page_sections
    WHERE page_id = ${page.id} AND is_visible = true
    ORDER BY sort_order
  `;
  const faqs = await sql`
    SELECT id, question, answer, sort_order
    FROM faqs
    WHERE page_id = ${page.id} AND is_published = true
    ORDER BY sort_order
  `;
  res.json({
    page: {
      ...page,
      content_overrides: page.content_overrides || {},
    },
    sections,
    faqs,
  });
});

router.get("/posts", async (req, res) => {
  const locale = req.query.locale || "en";
  const posts = await sql`
    SELECT id, slug, locale, title, excerpt, featured_image, published_at, seo_title
    FROM posts
    WHERE status = 'published' AND locale = ${locale}
    ORDER BY published_at DESC NULLS LAST
  `;
  res.json({ posts });
});

router.get("/posts/:slug", async (req, res) => {
  const locale = req.query.locale || "en";
  const post = (
    await sql`
      SELECT * FROM posts
      WHERE slug = ${req.params.slug} AND locale = ${locale} AND status = 'published'
      LIMIT 1
    `
  )[0];
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json({ post });
});

router.get("/brands", async (_req, res) => {
  const brands = await sql`
    SELECT * FROM brands WHERE is_published = true ORDER BY sort_order, name
  `;
  res.json({ brands });
});

router.get("/settings/general", async (_req, res) => {
  const row = (await sql`SELECT value FROM site_settings WHERE key = 'general' LIMIT 1`)[0];
  res.json({ settings: row?.value || {} });
});

router.post("/forms/:type", async (req, res) => {
  const formType = req.params.type;
  const payload = req.body || {};
  const rows = await sql`
    INSERT INTO form_submissions (form_type, payload)
    VALUES (${formType}, ${JSON.stringify(payload)}::jsonb)
    RETURNING id, created_at
  `;
  res.status(201).json({ submission: rows[0] });
});

export default router;
