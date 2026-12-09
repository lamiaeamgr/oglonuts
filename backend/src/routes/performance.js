import os from "os";
import { Router } from "express";
import { sql } from "../db.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";
import { cacheClear, cacheSnapshot } from "../cache.js";

const router = Router();
const startedAt = Date.now();

function measureEventLoopLag(ms = 50) {
  return new Promise((resolve) => {
    const start = process.hrtime.bigint();
    setTimeout(() => {
      const diffMs = Number(process.hrtime.bigint() - start) / 1e6;
      resolve(Math.max(0, Math.round((diffMs - ms) * 10) / 10));
    }, ms);
  });
}

router.get("/", requireAuth, requirePermission("performance.view"), async (_req, res) => {
  const dbStart = Date.now();
  const [pages, posts, faqs, brands, overrides] = await Promise.all([
    sql`SELECT COUNT(*)::int AS c FROM pages`,
    sql`SELECT COUNT(*)::int AS c FROM posts`,
    sql`SELECT COUNT(*)::int AS c FROM faqs`,
    sql`SELECT COUNT(*)::int AS c FROM brands`,
    sql`SELECT COUNT(*)::int AS c FROM pages WHERE content_overrides <> '{}'::jsonb`,
  ]);
  const dbMs = Date.now() - dbStart;
  const eventLoopLagMs = await measureEventLoopLag(40);

  const mem = process.memoryUsage();
  const load = os.loadavg?.() || [0, 0, 0];
  const totalMem = os.totalmem();
  const freeMem = os.freemem();

  res.json({
    performance: {
      uptimeSec: Math.round(process.uptime()),
      startedAt: new Date(startedAt).toISOString(),
      node: process.version,
      platform: `${process.platform} ${os.release()}`,
      arch: os.arch(),
      cpus: os.cpus()?.length || 0,
      metrics: {
        apiDbQueryMs: dbMs,
        eventLoopLagMs,
        loadAvg1m: Math.round(load[0] * 100) / 100,
        loadAvg5m: Math.round(load[1] * 100) / 100,
        loadAvg15m: Math.round(load[2] * 100) / 100,
        systemUsedMemPct: Math.round(((totalMem - freeMem) / totalMem) * 100),
      },
      memory: {
        rssMb: Math.round(mem.rss / 1024 / 1024),
        heapUsedMb: Math.round(mem.heapUsed / 1024 / 1024),
        heapTotalMb: Math.round(mem.heapTotal / 1024 / 1024),
        externalMb: Math.round((mem.external || 0) / 1024 / 1024),
        systemTotalMb: Math.round(totalMem / 1024 / 1024),
        systemFreeMb: Math.round(freeMem / 1024 / 1024),
      },
      cache: cacheSnapshot(),
      content: {
        pages: pages[0].c,
        posts: posts[0].c,
        faqs: faqs[0].c,
        brands: brands[0].c,
        pagesWithOverrides: overrides[0].c,
      },
    },
  });
});

router.post("/cache/clear", requireAuth, requirePermission("performance.cache"), async (_req, res) => {
  const result = cacheClear();
  await sql`
    INSERT INTO site_settings (key, value)
    VALUES ('cache', ${JSON.stringify({ lastClearedAt: result.at })}::jsonb)
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
  `;
  res.json({ ok: true, ...result });
});

export default router;
