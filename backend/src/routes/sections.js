import { Router } from "express";
import { sql } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/", requireAuth, async (req, res) => {
  const {
    pageId,
    sectionKey,
    label,
    blockDescription,
    sectionType = "content",
    sortOrder = 0,
    content = {},
    isVisible = true,
  } = req.body || {};
  if (!pageId || !sectionKey || !label) {
    return res.status(400).json({ error: "pageId, sectionKey and label are required" });
  }
  const description = blockDescription || label;
  const rows = await sql`
    INSERT INTO page_sections (
      page_id, section_key, label, block_description, section_type, sort_order, content, is_visible
    )
    VALUES (
      ${pageId},
      ${sectionKey},
      ${label},
      ${description},
      ${sectionType},
      ${sortOrder},
      ${JSON.stringify(content)}::jsonb,
      ${isVisible}
    )
    RETURNING *
  `;
  res.status(201).json({ section: rows[0] });
});

router.patch("/:id", requireAuth, async (req, res) => {
  const current = (await sql`SELECT * FROM page_sections WHERE id = ${req.params.id} LIMIT 1`)[0];
  if (!current) return res.status(404).json({ error: "Section not found" });

  const label = req.body.label ?? current.label;
  const blockDescription =
    req.body.blockDescription ??
    (req.body.label != null ? req.body.label : current.block_description || label);

  const next = {
    label,
    block_description: blockDescription,
    section_type: req.body.sectionType ?? current.section_type,
    sort_order: req.body.sortOrder ?? current.sort_order,
    content: req.body.content ?? current.content,
    is_visible: req.body.isVisible ?? current.is_visible,
  };

  const rows = await sql`
    UPDATE page_sections SET
      label = ${next.label},
      block_description = ${next.block_description},
      section_type = ${next.section_type},
      sort_order = ${next.sort_order},
      content = ${JSON.stringify(next.content)}::jsonb,
      is_visible = ${next.is_visible},
      updated_at = now()
    WHERE id = ${req.params.id}
    RETURNING *
  `;
  res.json({ section: rows[0] });
});

router.delete("/:id", requireAuth, async (req, res) => {
  await sql`DELETE FROM page_sections WHERE id = ${req.params.id}`;
  res.json({ ok: true });
});

export default router;
