import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

const PAGE_GROUPS = [
  ["/", "/fr/accueil", "/es/inicio", "/ru/glavnaya"],
  ["/brands", "/fr/nos-marques", "/es/nuestras-marcas", "/ru/nashi-brendy"],
  ["/b2b-services", "/fr/services-b2b", "/es/servicios-b2b", "/ru/b2b-uslugi"],
  [
    "/b2b-services/private-label",
    "/fr/services-b2b/marque-de-distributeur",
    "/es/servicios-b2b/marca-propia",
    "/ru/b2b-uslugi/sobstvennaya-torgovaya-marka",
  ],
  [
    "/b2b-services/roasting-as-service",
    "/fr/services-b2b/torrefaction-a-facon",
    "/es/servicios-b2b/servicio-de-tostado",
    "/ru/b2b-uslugi/kontraktnaya-obzharka",
  ],
  [
    "/b2b-services/export-distribution",
    "/fr/services-b2b/export-et-distribution",
    "/es/servicios-b2b/exportacion-y-distribucion",
    "/ru/b2b-uslugi/eksport-i-distribuciya",
  ],
  ["/about-us", "/fr/a-propos", "/es/quienes-somos", "/ru/o-kompanii"],
  ["/news-media", "/fr/actualites", "/es/noticias", "/ru/novosti"],
  ["/contact-us", "/fr/contactez-nous", "/es/contacto", "/ru/kontakty"],
];

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await client.connect();

const pages = (await client.query(`SELECT id, route, locale FROM pages`)).rows;
const byRoute = new Map(pages.map((p) => [p.route, p]));

let linked = 0;
for (const group of PAGE_GROUPS) {
  const source = byRoute.get(group[0]);
  if (!source) continue;
  await client.query(`UPDATE pages SET is_source = true, translation_of = NULL WHERE id = $1`, [source.id]);
  for (const route of group.slice(1)) {
    const page = byRoute.get(route);
    if (!page) continue;
    await client.query(
      `UPDATE pages SET is_source = false, translation_of = $2 WHERE id = $1`,
      [page.id, source.id],
    );
    linked += 1;
  }
}

// Any leftover non-EN marked as translation-like if unmatched: keep but force is_source false for non-en
await client.query(`UPDATE pages SET is_source = false WHERE locale <> 'en' AND translation_of IS NULL`);
await client.query(`UPDATE pages SET is_source = true, translation_of = NULL WHERE locale = 'en'`);

const summary = (
  await client.query(`
    SELECT locale,
           count(*)::int AS c,
           count(*) FILTER (WHERE is_source)::int AS sources,
           count(*) FILTER (WHERE translation_of IS NOT NULL)::int AS translations
    FROM pages GROUP BY locale ORDER BY locale
  `)
).rows;

await client.end();
console.log({ linked, summary });
