import "dotenv/config";
import { sql } from "../src/db.js";

const r = await sql`
  SELECT locale,
         count(*)::int AS c,
         count(*) FILTER (WHERE is_source)::int AS sources
  FROM pages
  GROUP BY locale
  ORDER BY locale
`;
console.log(r);

const sample = await sql`
  SELECT title, slug, locale, route, is_source, translation_of
  FROM pages
  ORDER BY slug, locale
  LIMIT 20
`;
console.log(sample);
process.exit(0);
