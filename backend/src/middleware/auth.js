import jwt from "jsonwebtoken";
import { sql } from "../db.js";
import { hasPermission, normalizePermissions } from "../permissions.js";

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "dev-secret");
    const rows = await sql`SELECT * FROM admins WHERE id = ${payload.id} LIMIT 1`;
    const admin = rows[0];
    if (!admin || admin.is_active === false) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }
    req.admin = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role || "admin",
      permissions: normalizePermissions(admin.role || "admin", admin.permissions || []),
    };
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.admin) return res.status(401).json({ error: "Authentication required" });
    if (!hasPermission(req.admin, permission)) {
      return res.status(403).json({ error: `Missing permission: ${permission}` });
    }
    return next();
  };
}
