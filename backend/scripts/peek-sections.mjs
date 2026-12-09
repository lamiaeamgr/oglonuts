import "dotenv/config";
import { sql } from "../src/db.js";

const rows = await sql`
  SELECT section_key, label, section_type, content
  FROM page_sections
  ORDER BY sort_order
  LIMIT 10
`;
console.log(JSON.stringify(rows, null, 2));
process.exit(0);
