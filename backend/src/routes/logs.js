import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { listAudit } from "../lib/audit.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const logs = await listAudit({
    entityType: req.query.entityType || null,
    entityId: req.query.entityId || null,
    limit: Math.min(Number(req.query.limit) || 50, 200),
  });
  res.json({ logs });
});

export default router;
