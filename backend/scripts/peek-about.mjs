import "dotenv/config";
import { sql } from "../src/db.js";

const pages = await sql`
  SELECT id, title, locale, route, is_source, translation_of
  FROM pages
  WHERE route IN ('/about-us','/fr/a-propos','/es/quienes-somos','/ru/o-kompanii')
  ORDER BY CASE WHEN locale='en' THEN 0 ELSE 1 END, locale
`;
console.log(pages);

const about = pages.find((p) => p.locale === "en");
const sections = await sql`
  SELECT sort_order, label, section_key, content
  FROM page_sections
  WHERE page_id = ${about.id}
  ORDER BY sort_order
`;
console.log(
  sections.map((s) => ({
    sort_order: s.sort_order,
    label: s.label,
    keys: Object.keys(s.content || {}),
  })),
);
process.exit(0);
