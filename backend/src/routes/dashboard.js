import { Router } from "express";
import { sql } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { cacheSnapshot } from "../cache.js";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  const [
    pageCount,
    postCount,
    faqCount,
    brandCount,
    pagesByLocale,
    postsByLocale,
    recentPages,
    recentPosts,
    sourcePages,
    translatedPages,
  ] = await Promise.all([
    sql`SELECT COUNT(*)::int AS c FROM pages`,
    sql`SELECT COUNT(*)::int AS c FROM posts`,
    sql`SELECT COUNT(*)::int AS c FROM faqs`,
    sql`SELECT COUNT(*)::int AS c FROM brands`,
    sql`SELECT locale, COUNT(*)::int AS c FROM pages GROUP BY locale ORDER BY locale`,
    sql`SELECT locale, COUNT(*)::int AS c FROM posts GROUP BY locale ORDER BY locale`,
    sql`SELECT id, title, locale, route, updated_at FROM pages ORDER BY updated_at DESC LIMIT 6`,
    sql`SELECT id, title, locale, status, updated_at FROM posts ORDER BY updated_at DESC LIMIT 6`,
    sql`SELECT COUNT(*)::int AS c FROM pages WHERE is_source = true`,
    sql`SELECT COUNT(*)::int AS c FROM pages WHERE is_source = false`,
  ]);

  res.json({
    dashboard: {
      counts: {
        pages: pageCount[0].c,
        posts: postCount[0].c,
        faqs: faqCount[0].c,
        brands: brandCount[0].c,
      },
      locales: {
        pages: pagesByLocale,
        posts: postsByLocale,
      },
      translations: {
        sourcePages: sourcePages[0].c,
        translatedPages: translatedPages[0].c,
        coveragePct:
          sourcePages[0].c > 0
            ? Math.round((translatedPages[0].c / (sourcePages[0].c * 3)) * 100)
            : 0,
      },
      recent: {
        pages: recentPages,
        posts: recentPosts,
      },
      health: {
        api: "ok",
        cache: cacheSnapshot(),
        node: process.version,
        uptimeSec: Math.round(process.uptime()),
      },
    },
  });
});

export default router;
