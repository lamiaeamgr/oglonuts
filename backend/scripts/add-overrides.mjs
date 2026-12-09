import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await client.connect();
const sql = fs.readFileSync(path.join(__dirname, "../sql/add_content_overrides.sql"), "utf8");
await client.query(sql);
await client.end();
console.log("content_overrides ready");
