import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sql } from "../db.js";
import { normalizePermissions } from "../permissions.js";

const router = Router();

function publicAdmin(admin) {
  return {
    id: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role || "admin",
    permissions: normalizePermissions(admin.role || "admin", admin.permissions || []),
    avatar_url: admin.avatar_url || null,
  };
}

router.post("/login", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const rows = await sql`SELECT * FROM admins WHERE email = ${email} LIMIT 1`;
  const admin = rows[0];
  if (!admin || admin.is_active === false) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const ok = await bcrypt.compare(password, admin.password_hash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  await sql`UPDATE admins SET last_login_at = now() WHERE id = ${admin.id}`;

  const payload = publicAdmin(admin);
  const token = jwt.sign(payload, process.env.JWT_SECRET || "dev-secret", { expiresIn: "7d" });

  return res.json({ token, admin: payload });
});

router.get("/me", async (req, res) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Authentication required" });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "dev-secret");
    const rows = await sql`SELECT * FROM admins WHERE id = ${payload.id} LIMIT 1`;
    const admin = rows[0];
    if (!admin || admin.is_active === false) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }
    return res.json({ admin: publicAdmin(admin) });
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
});

export default router;
