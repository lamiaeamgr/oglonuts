import fs from "fs";
import path from "path";
import readline from "readline";

const sqlPath = process.argv[2] || "C:/Users/hp/Downloads/u421400266_Zm6sm.sql";
const outDir = path.resolve("backend/seed");
fs.mkdirSync(outDir, { recursive: true });

function splitMysqlValues(tuple) {
  const values = [];
  let cur = "";
  let inStr = false;
  let escape = false;
  for (let i = 0; i < tuple.length; i += 1) {
    const ch = tuple[i];
    if (inStr) {
      if (escape) {
        cur += ch;
        escape = false;
        continue;
      }
      if (ch === "\\") {
        escape = true;
        cur += ch;
        continue;
      }
      if (ch === "'") {
        inStr = false;
        continue;
      }
      cur += ch;
      continue;
    }
    if (ch === "'") {
      inStr = true;
      continue;
    }
    if (ch === ",") {
      values.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  values.push(cur);
  return values.map((v) => {
    const t = v.trim();
    if (t === "NULL") return null;
    return t
      .replace(/\\'/g, "'")
      .replace(/\\"/g, '"')
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, "\r")
      .replace(/\\\\/g, "\\");
  });
}

function parseInsertTuples(sql) {
  const start = sql.indexOf("VALUES");
  if (start < 0) return [];
  const body = sql.slice(start + 6).trim().replace(/;$/, "");
  const tuples = [];
  let depth = 0;
  let inStr = false;
  let escape = false;
  let cur = "";
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (inStr) {
      cur += ch;
      if (escape) {
        escape = false;
        continue;
      }
      if (ch === "\\") {
        escape = true;
        continue;
      }
      if (ch === "'") inStr = false;
      continue;
    }
    if (ch === "'") {
      inStr = true;
      cur += ch;
      continue;
    }
    if (ch === "(") {
      if (depth === 0) cur = "";
      else cur += ch;
      depth += 1;
      continue;
    }
    if (ch === ")") {
      depth -= 1;
      if (depth === 0) {
        tuples.push(cur);
        cur = "";
      } else cur += ch;
      continue;
    }
    if (depth > 0) cur += ch;
  }
  return tuples;
}

async function collectInserts(table) {
  const rl = readline.createInterface({
    input: fs.createReadStream(sqlPath, { encoding: "utf8" }),
    crlfDelay: Infinity,
  });
  const marker = `INSERT INTO \`${table}\``;
  const chunks = [];
  let capturing = false;
  let buf = "";
  for await (const line of rl) {
    if (line.startsWith(marker)) {
      capturing = true;
      buf = line;
      continue;
    }
    if (!capturing) continue;
    buf += "\n" + line;
    if (line.trimEnd().endsWith(";")) {
      chunks.push(buf);
      buf = "";
      capturing = false;
    }
  }
  return chunks;
}

const POST_COLS = [
  "ID",
  "post_author",
  "post_date",
  "post_date_gmt",
  "post_content",
  "post_title",
  "post_excerpt",
  "post_status",
  "comment_status",
  "ping_status",
  "post_password",
  "post_name",
  "to_ping",
  "pinged",
  "post_modified",
  "post_modified_gmt",
  "post_content_filtered",
  "post_parent",
  "guid",
  "menu_order",
  "post_type",
  "post_mime_type",
  "comment_count",
];

const META_COLS = ["meta_id", "post_id", "meta_key", "meta_value"];
const TERM_COLS = ["term_id", "name", "slug", "term_group"];
const TAX_COLS = ["term_taxonomy_id", "term_id", "taxonomy", "description", "parent", "count"];
const REL_COLS = ["object_id", "term_taxonomy_id", "term_order"];

function rowsFromInserts(chunks, cols) {
  const rows = [];
  for (const chunk of chunks) {
    for (const tuple of parseInsertTuples(chunk)) {
      const values = splitMysqlValues(tuple);
      if (values.length < cols.length) continue;
      const row = {};
      cols.forEach((c, i) => {
        row[c] = values[i];
      });
      rows.push(row);
    }
  }
  return rows;
}

console.log("Reading wp_posts…");
const posts = rowsFromInserts(await collectInserts("wp_posts"), POST_COLS).filter((p) =>
  ["page", "post", "attachment"].includes(p.post_type),
);
console.log(`posts/pages/attachments: ${posts.length}`);

const usefulIds = new Set(posts.map((p) => String(p.ID)));
const usefulMetaKeys = new Set([
  "_wp_attached_file",
  "_wp_attachment_metadata",
  "_thumbnail_id",
  "_elementor_page_settings",
  "_elementor_data",
  "_elementor_edit_mode",
  "_yoast_wpseo_title",
  "_yoast_wpseo_metadesc",
  "_pll_language",
]);

console.log("Reading wp_postmeta (filtered)…");
const metaRows = [];
for (const chunk of await collectInserts("wp_postmeta")) {
  for (const tuple of parseInsertTuples(chunk)) {
    const values = splitMysqlValues(tuple);
    if (values.length < 4) continue;
    const row = {
      meta_id: values[0],
      post_id: values[1],
      meta_key: values[2],
      meta_value: values[3],
    };
    if (!usefulIds.has(String(row.post_id))) continue;
    if (!usefulMetaKeys.has(row.meta_key) && !String(row.meta_key || "").startsWith("pll_")) continue;
    // skip huge elementor blobs for seed summary; keep a truncated flag
    if (row.meta_key === "_elementor_data" && String(row.meta_value || "").length > 200000) {
      row.meta_value = JSON.stringify({ truncated: true, bytes: String(row.meta_value).length });
    }
    metaRows.push(row);
  }
}
console.log(`useful meta rows: ${metaRows.length}`);

console.log("Reading terms…");
const terms = rowsFromInserts(await collectInserts("wp_terms"), TERM_COLS);
const taxonomies = rowsFromInserts(await collectInserts("wp_term_taxonomy"), TAX_COLS);
const relationships = rowsFromInserts(await collectInserts("wp_term_relationships"), REL_COLS);

const pages = posts
  .filter((p) => p.post_type === "page" && p.post_status === "publish")
  .map((p) => ({
    id: Number(p.ID),
    title: p.post_title,
    slug: p.post_name,
    excerpt: p.post_excerpt,
    content: p.post_content,
    modified: p.post_modified,
    parent: Number(p.post_parent || 0),
    menuOrder: Number(p.menu_order || 0),
  }));

const articles = posts
  .filter((p) => p.post_type === "post" && p.post_status === "publish")
  .map((p) => ({
    id: Number(p.ID),
    title: p.post_title,
    slug: p.post_name,
    excerpt: p.post_excerpt,
    content: p.post_content,
    date: p.post_date,
    modified: p.post_modified,
  }));

const attachments = posts
  .filter((p) => p.post_type === "attachment")
  .map((p) => ({
    id: Number(p.ID),
    title: p.post_title,
    slug: p.post_name,
    mime: p.post_mime_type,
    guid: p.guid,
    parent: Number(p.post_parent || 0),
  }));

const byPost = new Map();
for (const m of metaRows) {
  const id = Number(m.post_id);
  if (!byPost.has(id)) byPost.set(id, {});
  byPost.get(id)[m.meta_key] = m.meta_value;
}

for (const page of pages) {
  page.meta = byPost.get(page.id) || {};
}
for (const article of articles) {
  article.meta = byPost.get(article.id) || {};
  const thumb = article.meta._thumbnail_id;
  if (thumb) {
    const att = attachments.find((a) => a.id === Number(thumb));
    article.featuredImage = att?.guid || null;
  }
}

const categories = taxonomies
  .filter((t) => t.taxonomy === "category")
  .map((t) => {
    const term = terms.find((x) => String(x.term_id) === String(t.term_id));
    return {
      id: Number(t.term_taxonomy_id),
      termId: Number(t.term_id),
      name: term?.name || "",
      slug: term?.slug || "",
      parent: Number(t.parent || 0),
      count: Number(t.count || 0),
    };
  });

fs.writeFileSync(path.join(outDir, "pages.json"), JSON.stringify(pages, null, 2));
fs.writeFileSync(path.join(outDir, "posts.json"), JSON.stringify(articles, null, 2));
fs.writeFileSync(path.join(outDir, "attachments.json"), JSON.stringify(attachments, null, 2));
fs.writeFileSync(path.join(outDir, "categories.json"), JSON.stringify(categories, null, 2));
fs.writeFileSync(
  path.join(outDir, "summary.json"),
  JSON.stringify(
    {
      pages: pages.length,
      posts: articles.length,
      attachments: attachments.length,
      categories: categories.length,
      pageSlugs: pages.map((p) => p.slug),
      postSlugs: articles.map((p) => p.slug),
    },
    null,
    2,
  ),
);

console.log("Wrote backend/seed/*.json");
console.log({ pages: pages.length, posts: articles.length, attachments: attachments.length });
