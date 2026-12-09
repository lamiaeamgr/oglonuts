import { sql } from "../db.js";

let ensured = false;

export async function ensureAuditTable() {
  if (ensured) return;
  await sql`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      entity_type TEXT NOT NULL,
      entity_id UUID,
      action TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      meta JSONB NOT NULL DEFAULT '{}'::jsonb,
      actor_id UUID,
      actor_name TEXT,
      actor_email TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_logs(entity_type, entity_id, created_at DESC)`;
  ensured = true;
}

export async function writeAudit({
  entityType,
  entityId = null,
  action,
  summary = "",
  meta = {},
  actor = null,
}) {
  await ensureAuditTable();
  const rows = await sql`
    INSERT INTO audit_logs (
      entity_type, entity_id, action, summary, meta, actor_id, actor_name, actor_email
    ) VALUES (
      ${entityType},
      ${entityId},
      ${action},
      ${summary || ""},
      ${JSON.stringify(meta || {})}::jsonb,
      ${actor?.id || null},
      ${actor?.name || null},
      ${actor?.email || null}
    )
    RETURNING *
  `;
  return rows[0];
}

export async function listAudit({ entityType, entityId = null, limit = 40 } = {}) {
  await ensureAuditTable();
  if (entityType && entityId) {
    return sql`
      SELECT * FROM audit_logs
      WHERE entity_type = ${entityType} AND entity_id = ${entityId}
      ORDER BY created_at DESC
      LIMIT ${limit}
    `;
  }
  if (entityType) {
    return sql`
      SELECT * FROM audit_logs
      WHERE entity_type = ${entityType}
      ORDER BY created_at DESC
      LIMIT ${limit}
    `;
  }
  return sql`
    SELECT * FROM audit_logs
    ORDER BY created_at DESC
    LIMIT ${limit}
  `;
}
