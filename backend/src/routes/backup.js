import { Router } from "express";
import { sql } from "../db.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

const router = Router();

router.post("/create", requireAuth, requirePermission("settings.edit"), async (_req, res) => {
  const [pages, sections, posts, faqs, brands, settings, admins] = await Promise.all([
    sql`SELECT * FROM pages ORDER BY locale, route`,
    sql`SELECT * FROM page_sections ORDER BY page_id, sort_order`,
    sql`SELECT id, wp_id, slug, locale, title, excerpt, body, featured_image, status, published_at, seo_title, seo_description, translation_of, is_source, created_at, updated_at FROM posts ORDER BY locale, slug`,
    sql`SELECT * FROM faqs ORDER BY locale, sort_order`,
    sql`SELECT * FROM brands ORDER BY sort_order, name`,
    sql`SELECT key, value, updated_at FROM site_settings ORDER BY key`,
    sql`SELECT id, email, name, role, is_active, created_at, updated_at FROM admins ORDER BY created_at`,
  ]);

  const backup = {
    createdAt: new Date().toISOString(),
    version: 1,
    pages,
    sections,
    posts,
    faqs,
    brands,
    settings,
    admins,
  };

  res.setHeader("Content-Type", "application/json");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="oglonuts-backup-${new Date().toISOString().slice(0, 10)}.json"`,
  );
  res.send(JSON.stringify(backup, null, 2));
});

export default router;
