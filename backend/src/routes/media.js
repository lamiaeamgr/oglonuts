import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Router } from "express";
import multer from "multer";
import { sql } from "../db.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, "../../uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safe = String(file.originalname || "image")
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/-+/g, "-");
    cb(null, `${Date.now()}-${safe}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!/^image\//.test(file.mimetype)) {
      return cb(new Error("Only image uploads are allowed"));
    }
    return cb(null, true);
  },
});

router.get("/", requireAuth, async (req, res) => {
  const q = String(req.query.q || "").trim();
  const media = q
    ? await sql`
        SELECT * FROM media_assets
        WHERE title ILIKE ${"%" + q + "%"} OR url ILIKE ${"%" + q + "%"}
        ORDER BY created_at DESC
        LIMIT 100
      `
    : await sql`SELECT * FROM media_assets ORDER BY created_at DESC LIMIT 100`;
  res.json({ media });
});

router.post("/", requireAuth, requirePermission("media.manage"), async (req, res) => {
  const { title = "", url, mimeType, altText = "" } = req.body || {};
  if (!url) return res.status(400).json({ error: "url is required" });
  const rows = await sql`
    INSERT INTO media_assets (title, url, mime_type, alt_text)
    VALUES (${title}, ${url}, ${mimeType || null}, ${altText})
    RETURNING *
  `;
  res.status(201).json({ asset: rows[0] });
});

router.post("/upload", requireAuth, requirePermission("media.manage"), (req, res) => {
  upload.single("file")(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message || "Upload failed" });
    if (!req.file) return res.status(400).json({ error: "file is required" });
    const url = `/uploads/${req.file.filename}`;
    const rows = await sql`
      INSERT INTO media_assets (title, url, mime_type, alt_text)
      VALUES (
        ${req.body?.title || req.file.originalname || "Upload"},
        ${url},
        ${req.file.mimetype},
        ${req.body?.altText || ""}
      )
      RETURNING *
    `;
    res.status(201).json({ asset: rows[0], url });
  });
});

router.delete("/:id", requireAuth, requirePermission("media.manage"), async (req, res) => {
  await sql`DELETE FROM media_assets WHERE id = ${req.params.id}`;
  res.json({ ok: true });
});

export default router;
