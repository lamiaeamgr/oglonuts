import { Router } from "express";
import { sql } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  const rows = await sql`SELECT key, value, updated_at FROM site_settings ORDER BY key`;
  const settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  res.json({ settings });
});

router.put("/:key", requireAuth, async (req, res) => {
  const key = req.params.key;
  const value = req.body?.value ?? req.body ?? {};
  const rows = await sql`
    INSERT INTO site_settings (key, value)
    VALUES (${key}, ${JSON.stringify(value)}::jsonb)
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
    RETURNING key, value, updated_at
  `;
  res.json({ setting: rows[0] });
});

export default router;
