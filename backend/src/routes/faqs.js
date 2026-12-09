import { Router } from "express";
import { sql } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { writeAudit } from "../lib/audit.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const pageId = req.query.pageId;
  const locale = String(req.query.locale || "").trim();
  const q = String(req.query.q || "").trim();
  const like = q ? `%${q}%` : null;

  let faqs;
  if (pageId) {
    faqs = await sql`SELECT * FROM faqs WHERE page_id = ${pageId} ORDER BY sort_order`;
  } else if (like && locale) {
    faqs = await sql`
      SELECT f.*, p.title AS page_title, p.route AS page_route
      FROM faqs f LEFT JOIN pages p ON p.id = f.page_id
      WHERE f.locale = ${locale}
        AND (f.question ILIKE ${like} OR f.answer ILIKE ${like})
      ORDER BY f.is_source DESC, f.sort_order
    `;
  } else if (like) {
    faqs = await sql`
      SELECT f.*, p.title AS page_title, p.route AS page_route
      FROM faqs f LEFT JOIN pages p ON p.id = f.page_id
      WHERE f.question ILIKE ${like} OR f.answer ILIKE ${like}
      ORDER BY f.is_source DESC, f.sort_order
    `;
  } else if (locale) {
    faqs = await sql`
      SELECT f.*, p.title AS page_title, p.route AS page_route
      FROM faqs f LEFT JOIN pages p ON p.id = f.page_id
      WHERE f.locale = ${locale}
      ORDER BY f.is_source DESC, f.sort_order
    `;
  } else {
    faqs = await sql`
      SELECT f.*, p.title AS page_title, p.route AS page_route
      FROM faqs f LEFT JOIN pages p ON p.id = f.page_id
      ORDER BY f.is_source DESC, f.sort_order
    `;
  }
  res.json({ faqs });
});

router.get("/:id", requireAuth, async (req, res) => {
  const rows = await sql`
    SELECT f.*, p.title AS page_title, p.route AS page_route
    FROM faqs f LEFT JOIN pages p ON p.id = f.page_id
    WHERE f.id = ${req.params.id}
    LIMIT 1
  `;
  if (!rows[0]) return res.status(404).json({ error: "FAQ not found" });
  res.json({ faq: rows[0] });
});

router.post("/", requireAuth, async (req, res) => {
  const { pageId, locale = "en", question, answer, sortOrder = 0, isPublished = true } = req.body || {};
  if (!question || !answer) return res.status(400).json({ error: "question and answer are required" });
  const rows = await sql`
    INSERT INTO faqs (page_id, locale, question, answer, sort_order, is_published)
    VALUES (${pageId || null}, ${locale}, ${question}, ${answer}, ${sortOrder}, ${isPublished})
    RETURNING *
  `;
  await writeAudit({
    entityType: "faq",
    entityId: rows[0].id,
    action: "create",
    summary: `Created FAQ “${question}”`,
    meta: { locale },
    actor: req.admin,
  });
  res.status(201).json({ faq: rows[0] });
});

router.patch("/:id", requireAuth, async (req, res) => {
  const current = (await sql`SELECT * FROM faqs WHERE id = ${req.params.id} LIMIT 1`)[0];
  if (!current) return res.status(404).json({ error: "FAQ not found" });
  const rows = await sql`
    UPDATE faqs SET
      page_id = ${req.body.pageId ?? current.page_id},
      locale = ${req.body.locale ?? current.locale},
      question = ${req.body.question ?? current.question},
      answer = ${req.body.answer ?? current.answer},
      sort_order = ${req.body.sortOrder ?? current.sort_order},
      is_published = ${req.body.isPublished ?? current.is_published},
      updated_at = now()
    WHERE id = ${req.params.id}
    RETURNING *
  `;
  await writeAudit({
    entityType: "faq",
    entityId: rows[0].id,
    action: "update",
    summary: `Updated FAQ “${rows[0].question}”`,
    meta: { locale: rows[0].locale },
    actor: req.admin,
  });
  res.json({ faq: rows[0] });
});

router.delete("/:id", requireAuth, async (req, res) => {
  const current = (await sql`SELECT * FROM faqs WHERE id = ${req.params.id} LIMIT 1`)[0];
  await sql`DELETE FROM faqs WHERE id = ${req.params.id}`;
  if (current) {
    await writeAudit({
      entityType: "faq",
      entityId: current.id,
      action: "delete",
      summary: `Deleted FAQ “${current.question}”`,
      meta: { locale: current.locale },
      actor: req.admin,
    });
  }
  res.json({ ok: true });
});

export default router;
