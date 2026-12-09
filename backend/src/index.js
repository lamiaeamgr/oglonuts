import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import pagesRoutes from "./routes/pages.js";
import sectionsRoutes from "./routes/sections.js";
import postsRoutes from "./routes/posts.js";
import faqsRoutes from "./routes/faqs.js";
import brandsRoutes from "./routes/brands.js";
import mediaRoutes from "./routes/media.js";
import settingsRoutes from "./routes/settings.js";
import publicRoutes from "./routes/public.js";
import usersRoutes from "./routes/users.js";
import profileRoutes from "./routes/profile.js";
import performanceRoutes from "./routes/performance.js";
import reportsRoutes from "./routes/reports.js";
import dashboardRoutes from "./routes/dashboard.js";
import backupRoutes from "./routes/backup.js";
import logsRoutes from "./routes/logs.js";
import { ensureAuditTable } from "./lib/audit.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

const app = express();
const port = Number(process.env.PORT || 4000);
const origins = String(
  process.env.CORS_ORIGIN ||
    "http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:4500,http://localhost:4500",
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, cb) {
      // Same-origin admin UI and local frontends are allowed.
      if (!origin || origins.includes(origin) || /localhost|127\.0\.0\.1/.test(origin)) {
        return cb(null, true);
      }
      return cb(null, false);
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "4mb" }));
app.use("/admin", express.static(path.join(__dirname, "../admin")));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "oglonuts-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin/pages", pagesRoutes);
app.use("/api/admin/sections", sectionsRoutes);
app.use("/api/admin/posts", postsRoutes);
app.use("/api/admin/faqs", faqsRoutes);
app.use("/api/admin/brands", brandsRoutes);
app.use("/api/admin/media", mediaRoutes);
app.use("/api/admin/settings", settingsRoutes);
app.use("/api/admin/users", usersRoutes);
app.use("/api/admin/profile", profileRoutes);
app.use("/api/admin/performance", performanceRoutes);
app.use("/api/admin/reports", reportsRoutes);
app.use("/api/admin/dashboard", dashboardRoutes);
app.use("/api/admin/backup", backupRoutes);
app.use("/api/admin/logs", logsRoutes);
app.use("/api/public", publicRoutes);

app.get(/^\/admin(?:\/.*)?$/, (req, res, next) => {
  if (path.extname(req.path)) return next();
  res.sendFile(path.join(__dirname, "../admin/index.html"));
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || "Server error" });
});

ensureAuditTable().catch((err) => console.warn("audit table:", err.message));

const server = app.listen(port, "127.0.0.1", () => {
  console.log(`Oglo Nuts backend on http://127.0.0.1:${port}`);
  console.log(`Back office: http://127.0.0.1:${port}/admin/`);
});

server.on("error", (err) => {
  console.error("Server error:", err);
  process.exit(1);
});

process.on("uncaughtException", (err) => {
  console.error("uncaughtException", err);
});

process.on("unhandledRejection", (err) => {
  console.error("unhandledRejection", err);
});
