import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import pg from "pg";
import { parseMirrorSections } from "../src/lib/sectionParser.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

const root = path.join(__dirname, "../..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "public/mirror/manifest.json"), "utf8"));
const byRoute = new Map(manifest.map((item) => [item.route, item]));

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await client.connect();

const pages = (await client.query(`SELECT id, route, title, locale FROM pages`)).rows;
let updated = 0;

for (const page of pages) {
  const entry = byRoute.get(page.route);
  if (!entry?.file) {
    console.warn("No mirror file for", page.route);
    continue;
  }
  const filePath = path.join(root, "public", entry.file.replace(/^\//, ""));
  if (!fs.existsSync(filePath)) {
    console.warn("Missing file", filePath);
    continue;
  }
  const html = fs.readFileSync(filePath, "utf8");
  const sections = parseMirrorSections(html);
  if (!sections.length) {
    console.warn("No sections parsed for", page.route);
    continue;
  }

  await client.query(`DELETE FROM page_sections WHERE page_id = $1`, [page.id]);
  for (const section of sections) {
    await client.query(
      `INSERT INTO page_sections
        (page_id, section_key, label, block_description, section_type, sort_order, content, is_visible)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,true)`,
      [
        page.id,
        section.section_key,
        section.label,
        section.block_description || section.label,
        section.section_type,
        section.sort_order,
        JSON.stringify(section.content),
      ],
    );
  }
  updated += 1;
  console.log(`${page.locale} ${page.route}: ${sections.length} sections`);
}

await client.end();
console.log(`Rebuilt sections for ${updated} pages.`);
