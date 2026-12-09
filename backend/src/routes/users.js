import { Router } from "express";
import bcrypt from "bcryptjs";
import { sql } from "../db.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";
import { ALL_PERMISSION_KEYS, PERMISSIONS, ROLE_PRESETS, normalizePermissions } from "../permissions.js";

const router = Router();

function publicUser(row) {
  if (!row) return null;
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

router.get("/meta", requireAuth, requirePermission("users.view"), (_req, res) => {
  res.json({
    permissions: PERMISSIONS,
    roles: Object.entries(ROLE_PRESETS).map(([key, value]) => ({
      key,
      label: value.label,
      permissions: value.permissions,
    })),
  });
});

router.get("/", requireAuth, requirePermission("users.view"), async (_req, res) => {
  const rows = await sql`
    SELECT id, email, name, role, permissions, avatar_url, is_active, last_login_at, created_at, updated_at
    FROM admins
    ORDER BY created_at ASC
  `;
  res.json({ users: rows.map(publicUser) });
});

router.post("/", requireAuth, requirePermission("users.manage"), async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const name = String(req.body?.name || "").trim() || "User";
  const password = String(req.body?.password || "");
  const role = String(req.body?.role || "content_editor");
  if (!email || !password) return res.status(400).json({ error: "email and password are required" });
  if (password.length < 8) return res.status(400).json({ error: "Password must be at least 8 characters" });
  if (!ROLE_PRESETS[role] && role !== "admin") {
    return res.status(400).json({ error: "Invalid role" });
  }

  const permissions = normalizePermissions(role, req.body?.permissions);
  const hash = await bcrypt.hash(password, 10);
  try {
    const rows = await sql`
      INSERT INTO admins (email, password_hash, name, role, permissions, is_active)
      VALUES (${email}, ${hash}, ${name}, ${role}, ${JSON.stringify(permissions)}::jsonb, ${req.body?.isActive !== false})
      RETURNING id, email, name, role, permissions, avatar_url, is_active, last_login_at, created_at, updated_at
    `;
    res.status(201).json({ user: publicUser(rows[0]) });
  } catch (err) {
    if (String(err.message || "").includes("unique")) {
      return res.status(409).json({ error: "Email already exists" });
    }
    throw err;
  }
});

router.patch("/:id", requireAuth, requirePermission("users.manage"), async (req, res) => {
  const current = (
    await sql`SELECT * FROM admins WHERE id = ${req.params.id} LIMIT 1`
  )[0];
  if (!current) return res.status(404).json({ error: "User not found" });

  const role = req.body.role ?? current.role ?? "admin";
  const permissions = normalizePermissions(
    role,
    req.body.permissions !== undefined ? req.body.permissions : current.permissions,
  );

  let passwordHash = current.password_hash;
  if (req.body.password) {
    if (String(req.body.password).length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters" });
    }
    passwordHash = await bcrypt.hash(String(req.body.password), 10);
  }

  const rows = await sql`
    UPDATE admins SET
      email = ${String(req.body.email || current.email).trim().toLowerCase()},
      name = ${String(req.body.name || current.name).trim()},
      role = ${role},
      permissions = ${JSON.stringify(permissions)}::jsonb,
      avatar_url = ${req.body.avatarUrl === undefined ? current.avatar_url : req.body.avatarUrl || null},
      is_active = ${req.body.isActive === undefined ? current.is_active !== false : Boolean(req.body.isActive)},
      password_hash = ${passwordHash},
      updated_at = now()
    WHERE id = ${req.params.id}
    RETURNING id, email, name, role, permissions, avatar_url, is_active, last_login_at, created_at, updated_at
  `;
  res.json({ user: publicUser(rows[0]), allPermissions: ALL_PERMISSION_KEYS });
});

router.delete("/:id", requireAuth, requirePermission("users.manage"), async (req, res) => {
  if (req.admin?.id === req.params.id) {
    return res.status(400).json({ error: "You cannot delete your own account" });
  }
  const count = (await sql`SELECT COUNT(*)::int AS c FROM admins WHERE is_active = true`)[0]?.c || 0;
  if (count <= 1) return res.status(400).json({ error: "Cannot delete the last active user" });
  await sql`DELETE FROM admins WHERE id = ${req.params.id}`;
  res.json({ ok: true });
});

export default router;
