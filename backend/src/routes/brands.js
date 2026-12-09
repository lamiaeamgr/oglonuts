import { Router } from "express";
import { sql } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { writeAudit } from "../lib/audit.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const q = String(req.query.q || "").trim();
  const like = q ? `%${q}%` : null;
  const brands = like
    ? await sql`
        SELECT * FROM brands
        WHERE name ILIKE ${like} OR slug ILIKE ${like} OR tagline ILIKE ${like}
        ORDER BY sort_order, name
      `
    : await sql`SELECT * FROM brands ORDER BY sort_order, name`;
  res.json({ brands });
});

router.get("/:id", requireAuth, async (req, res) => {
  const brand = (await sql`SELECT * FROM brands WHERE id = ${req.params.id} LIMIT 1`)[0];
  if (!brand) return res.status(404).json({ error: "Brand not found" });
  res.json({ brand });
});

router.post("/", requireAuth, async (req, res) => {
  const {
    slug,
    name,
    tagline = "",
    description = "",
    logoUrl,
    imageUrl,
    sortOrder = 0,
    isPublished = true,
  } = req.body || {};
  if (!slug || !name) return res.status(400).json({ error: "slug and name are required" });
  const rows = await sql`
    INSERT INTO brands (slug, name, tagline, description, logo_url, image_url, sort_order, is_published)
    VALUES (${slug}, ${name}, ${tagline}, ${description}, ${logoUrl || null}, ${imageUrl || null}, ${sortOrder}, ${isPublished})
    RETURNING *
  `;
  await writeAudit({
    entityType: "brand",
    entityId: rows[0].id,
    action: "create",
    summary: `Created brand “${name}”`,
    actor: req.admin,
  });
  res.status(201).json({ brand: rows[0] });
});

router.patch("/:id", requireAuth, async (req, res) => {
  const current = (await sql`SELECT * FROM brands WHERE id = ${req.params.id} LIMIT 1`)[0];
  if (!current) return res.status(404).json({ error: "Brand not found" });
  const rows = await sql`
    UPDATE brands SET
      slug = ${req.body.slug ?? current.slug},
      name = ${req.body.name ?? current.name},
      tagline = ${req.body.tagline ?? current.tagline},
      description = ${req.body.description ?? current.description},
      logo_url = ${req.body.logoUrl ?? current.logo_url},
      image_url = ${req.body.imageUrl ?? current.image_url},
      sort_order = ${req.body.sortOrder ?? current.sort_order},
      is_published = ${req.body.isPublished ?? current.is_published},
      updated_at = now()
    WHERE id = ${req.params.id}
    RETURNING *
  `;
  await writeAudit({
    entityType: "brand",
    entityId: rows[0].id,
    action: "update",
    summary: `Updated brand “${rows[0].name}”`,
    actor: req.admin,
  });
  res.json({ brand: rows[0] });
});

router.delete("/:id", requireAuth, async (req, res) => {
  const current = (await sql`SELECT * FROM brands WHERE id = ${req.params.id} LIMIT 1`)[0];
  await sql`DELETE FROM brands WHERE id = ${req.params.id}`;
  if (current) {
    await writeAudit({
      entityType: "brand",
      entityId: current.id,
      action: "delete",
      summary: `Deleted brand “${current.name}”`,
      actor: req.admin,
    });
  }
  res.json({ ok: true });
});

export default router;
