import fs from "fs";
import readline from "readline";

const path = process.argv[2] || "C:/Users/hp/Downloads/u421400266_Zm6sm.sql";
const rl = readline.createInterface({
  input: fs.createReadStream(path, { encoding: "utf8" }),
  crlfDelay: Infinity,
});

const types = new Map();
let inPosts = false;
let buf = "";
let batches = 0;

for await (const line of rl) {
  if (line.startsWith("INSERT INTO `wp_posts`")) {
    inPosts = true;
    buf = line;
    continue;
  }
  if (!inPosts) continue;
  buf += "\n" + line;
  if (!line.trimEnd().endsWith(";")) continue;
  batches += 1;
  for (const t of [
    "page",
    "post",
    "attachment",
    "revision",
    "nav_menu_item",
    "elementor_library",
    "e-floating-buttons",
    "oembed_cache",
    "wp_navigation",
    "custom_css",
    "customize_changeset",
  ]) {
    const re = new RegExp(`,'${t}',`, "g");
    const n = (buf.match(re) || []).length;
    if (n) types.set(t, (types.get(t) || 0) + n);
  }
  buf = "";
  inPosts = false;
}

console.log(JSON.stringify({ batches, types: Object.fromEntries([...types.entries()].sort((a, b) => b[1] - a[1])) }, null, 2));
