import dotenv from "dotenv";
import { neon } from "@neondatabase/serverless";
import pg from "pg";

dotenv.config();

function clean(url = "") {
  return String(url).trim().replace(/^"|"$/g, "").replace(/^'|'$/g, "");
}

const pooled = clean(process.env.DATABASE_URL);
const unpooled = clean(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);

console.log("testing neon serverless…");
try {
  const sql = neon(pooled);
  const rows = await sql`select now() as now`;
  console.log("neon ok", rows[0]);
} catch (err) {
  console.error("neon failed", err.message);
}

console.log("testing pg client unpooled…");
try {
  const client = new pg.Client({
    connectionString: unpooled,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();
  const res = await client.query("select now() as now");
  console.log("pg ok", res.rows[0]);
  await client.end();
} catch (err) {
  console.error("pg failed", err.message);
}
