import { Router } from "express";
import bcrypt from "bcryptjs";
import { sql } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { normalizePermissions } from "../permissions.js";

const router = Router();

function publicUser(row) {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role || "admin",
    permissions: normalizePermissions(row.role || "admin", row.permissions || []),
    avatar_url: row.avatar_url || null,
    is_active: row.is_active !== false,
    last_login_at: row.last_login_at || null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

router.get("/", requireAuth, async (req, res) => {
  const rows = await sql`SELECT * FROM admins WHERE id = ${req.admin.id} LIMIT 1`;
  const user = rows[0];
  if (!user) return res.status(404).json({ error: "Profile not found" });
  res.json({ profile: publicUser(user) });
});

router.patch("/", requireAuth, async (req, res) => {
  const current = (await sql`SELECT * FROM admins WHERE id = ${req.admin.id} LIMIT 1`)[0];
  if (!current) return res.status(404).json({ error: "Profile not found" });

  let passwordHash = current.password_hash;
  if (req.body.password) {
    if (!req.body.currentPassword) {
      return res.status(400).json({ error: "Current password is required" });
    }
    const ok = await bcrypt.compare(String(req.body.currentPassword), current.password_hash);
    if (!ok) return res.status(401).json({ error: "Current password is incorrect" });
    if (String(req.body.password).length < 8) {
      return res.status(400).json({ error: "New password must be at least 8 characters" });
    }
    passwordHash = await bcrypt.hash(String(req.body.password), 10);
  }

  const rows = await sql`
    UPDATE admins SET
      name = ${String(req.body.name || current.name).trim()},
      email = ${String(req.body.email || current.email).trim().toLowerCase()},
      avatar_url = ${req.body.avatarUrl === undefined ? current.avatar_url : req.body.avatarUrl || null},
      password_hash = ${passwordHash},
      updated_at = now()
    WHERE id = ${req.admin.id}
    RETURNING *
  `;
  res.json({ profile: publicUser(rows[0]) });
});

export default router;
