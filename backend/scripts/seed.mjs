import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

if (!process.env.DATABASE_URL) {
  console.error("Missing DATABASE_URL in backend/.env");
  process.exit(1);
}

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await client.connect();

const seedDir = path.join(__dirname, "../seed");
const pages = JSON.parse(fs.readFileSync(path.join(seedDir, "pages.json"), "utf8"));
const posts = JSON.parse(fs.readFileSync(path.join(seedDir, "posts.json"), "utf8"));
const attachments = JSON.parse(fs.readFileSync(path.join(seedDir, "attachments.json"), "utf8"));
const categories = JSON.parse(fs.readFileSync(path.join(seedDir, "categories.json"), "utf8"));

const ROUTE_BY_SLUG = {
  home: "/",
  accueil: "/fr/accueil",
  inicio: "/es/inicio",
  glavnaya: "/ru/glavnaya",
  brands: "/brands",
  "nos-marques": "/fr/nos-marques",
  "nuestras-marcas": "/es/nuestras-marcas",
  "nashi-brendy": "/ru/nashi-brendy",
  "b2b-services": "/b2b-services",
  "services-b2b": "/fr/services-b2b",
  "servicios-b2b": "/es/servicios-b2b",
  "b2b-uslugi": "/ru/b2b-uslugi",
  "private-label": "/b2b-services/private-label",
  "marque-de-distributeur": "/fr/services-b2b/marque-de-distributeur",
  "marca-propia": "/es/servicios-b2b/marca-propia",
  "sobstvennaya-torgovaya-marka": "/ru/b2b-uslugi/sobstvennaya-torgovaya-marka",
  "roasting-as-service": "/b2b-services/roasting-as-service",
  "torrefaction-a-facon": "/fr/services-b2b/torrefaction-a-facon",
  "servicio-de-tostado": "/es/servicios-b2b/servicio-de-tostado",
  "kontraktnaya-obzharka": "/ru/b2b-uslugi/kontraktnaya-obzharka",
  "export-distribution": "/b2b-services/export-distribution",
  "export-et-distribution": "/fr/services-b2b/export-et-distribution",
  "exportacion-y-distribucion": "/es/servicios-b2b/exportacion-y-distribucion",
  "eksport-i-distribuciya": "/ru/b2b-uslugi/eksport-i-distribuciya",
  "about-us": "/about-us",
  "a-propos": "/fr/a-propos",
  "quienes-somos": "/es/quienes-somos",
  "o-kompanii": "/ru/o-kompanii",
  "news-media": "/news-media",
  actualites: "/fr/actualites",
  noticias: "/es/noticias",
  novosti: "/ru/novosti",
  "contact-us": "/contact-us",
  "contactez-nous": "/fr/contactez-nous",
  contacto: "/es/contacto",
  kontakty: "/ru/kontakty",
};

const FR_SLUGS = new Set([
  "accueil", "nos-marques", "services-b2b", "a-propos", "actualites", "contactez-nous",
  "torrefaction-a-facon", "marque-de-distributeur", "export-et-distribution",
  "gulfood-2026-snacks-marocains", "snacks-marocains-dans-le-monde",
]);
const ES_SLUGS = new Set([
  "inicio", "nuestras-marcas", "servicios-b2b", "quienes-somos", "noticias", "contacto",
  "servicio-de-tostado", "marca-propia", "exportacion-y-distribucion",
  "gulfood-2026-snacks-marroquies", "snacks-marroquies-por-el-mundo",
]);
const RU_SLUGS = new Set([
  "glavnaya", "nashi-brendy", "b2b-uslugi", "o-kompanii", "novosti", "kontakty",
  "kontraktnaya-obzharka", "sobstvennaya-torgovaya-marka", "eksport-i-distribuciya",
  "gulfood-2026-marokkanskie-sneki", "marokkanskie-sneki-po-vsemu-miru",
]);

function localeForSlug(slug) {
  if (FR_SLUGS.has(slug)) return "fr";
  if (ES_SLUGS.has(slug)) return "es";
  if (RU_SLUGS.has(slug)) return "ru";
  return "en";
}

function rewriteMediaUrl(url) {
  if (!url) return url;
  return String(url).replace(
    "https://pink-mallard-353946.hostingersite.com",
    "https://oglonuts.com",
  );
}

function stripHtml(html = "") {
  return String(html)
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&rsquo;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function buildSections(page) {
  return [
    {
      section_key: "hero",
      label: "Hero",
      section_type: "hero",
      sort_order: 10,
      content: {
        eyebrow: "",
        title: page.title,
        subtitle: stripHtml(page.excerpt || page.content).slice(0, 280),
        primaryCtaLabel: "Contact us",
        primaryCtaUrl: "/contact-us",
        secondaryCtaLabel: "",
        secondaryCtaUrl: "",
        backgroundImage: "",
      },
    },
    {
      section_key: "body",
      label: "Main content",
      section_type: "richtext",
      sort_order: 20,
      content: { html: page.content || `<p>${page.title}</p>` },
    },
    {
      section_key: "cta",
      label: "Bottom CTA",
      section_type: "cta",
      sort_order: 30,
      content: {
        title: "Ready to work together?",
        text: "Tell us about your project and we will get back within 24 hours.",
        buttonLabel: "Contact us",
        buttonUrl: "/contact-us",
      },
    },
  ];
}

const FAQS = {
  "private-label": [
    { q: "Can you develop a completely new recipe, or only match existing ones?", a: "Both. We create from scratch or match an existing specification." },
    { q: "Is my concept protected?", a: "Yes. Full confidentiality on every project — your brand and recipe stay yours." },
    { q: "What certifications will my product carry?", a: "Every product is made under FDA, ISO 9001, and ISO 22000 standards." },
    { q: "Do you handle packaging too?", a: "Yes. From formulation through to shelf-ready conditioning." },
  ],
  "roasting-as-service": [
    { q: "What roasting capability does OgloNuts® showcase?", a: "OgloNuts® showcases roasting capability for nuts, seeds, legumes, and mixed bases, with attention to heat, time, color, aroma, texture, freshness, crunch, finish path, and commercial use." },
    { q: "Is this page for quotation or capability discovery?", a: "This page is designed first as a capability showcase. It helps buyers understand what OgloNuts® can roast and how the roasted base can support bulk, private label, retail, distribution, or export needs." },
    { q: "Can OgloNuts® support private label roasting?", a: "Yes. Roasting capability can support private label snack development, including roasted bases, seasoning-ready formats, packaging options, and market-specific product discussions." },
  ],
};

const BRANDS = [
  { slug: "pikota", name: "Pikota", tagline: "Bold everyday crunch" },
  { slug: "californio", name: "Californio", tagline: "California-inspired nuts" },
  { slug: "el-toro", name: "El Toro", tagline: "Strong flavors" },
  { slug: "nutix", name: "Nutix", tagline: "Premium nut mixes" },
  { slug: "maestro", name: "Maestro", tagline: "Crafted snacking" },
  { slug: "pipabuela", name: "Pipabuela", tagline: "Sunflower seeds classic" },
];

const email = process.env.ADMIN_EMAIL || "admin@oglonuts.com";
const password = process.env.ADMIN_PASSWORD || "OgloAdmin2026!";
const hash = await bcrypt.hash(password, 10);

console.log("Seeding admin…");
await client.query(
  `INSERT INTO admins (email, password_hash, name)
   VALUES ($1, $2, $3)
   ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
  [email, hash, "Oglo Admin"],
);

console.log("Seeding settings…");
await client.query(
  `INSERT INTO site_settings (key, value)
   VALUES ('general', $1::jsonb)
   ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
  [
    JSON.stringify({
      brandName: "Oglo Nuts®",
      email: "contact@oglonuts.com",
      exportEmail: "export@oglonuts.com",
      phones: ["(+212) 661-829809", "(+212) 662-683033"],
      address: "Zone Industrielle Vieux Marché, Parc N° 60 & 63, Tétouan, Morocco",
      socials: {
        instagram: "https://www.instagram.com/oglonuts/",
        facebook: "https://www.facebook.com/oglonuts/",
        linkedin: "https://www.linkedin.com/company/oglonuts/",
        whatsapp: "https://wa.me/212662683033",
      },
      catalogueUrl: "https://assets.oglonuts.com/catalogue/oglonuts-catalogue-2026.pdf",
    }),
  ],
);

console.log("Seeding media…");
for (const item of attachments) {
  await client.query(
    `INSERT INTO media_assets (wp_id, title, url, mime_type)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (wp_id) DO UPDATE SET title = EXCLUDED.title, url = EXCLUDED.url, mime_type = EXCLUDED.mime_type`,
    [item.id, item.title || "", rewriteMediaUrl(item.guid), item.mime || null],
  );
}

console.log("Seeding categories…");
for (const cat of categories) {
  if (!cat.slug) continue;
  await client.query(
    `INSERT INTO categories (slug, name, locale)
     VALUES ($1, $2, $3)
     ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name`,
    [cat.slug, cat.name, localeForSlug(cat.slug)],
  );
}

console.log("Seeding pages + sections…");
for (const page of pages) {
  const locale = localeForSlug(page.slug);
  const route = ROUTE_BY_SLUG[page.slug] || `/${page.slug}`;
  const result = await client.query(
    `INSERT INTO pages (wp_id, slug, locale, route, title, status, seo_title, seo_description)
     VALUES ($1, $2, $3, $4, $5, 'published', $6, $7)
     ON CONFLICT (route) DO UPDATE SET
       title = EXCLUDED.title,
       seo_title = EXCLUDED.seo_title,
       seo_description = EXCLUDED.seo_description,
       updated_at = now()
     RETURNING id`,
    [
      page.id,
      page.slug,
      locale,
      route,
      page.title,
      page.meta?._yoast_wpseo_title || page.title,
      page.meta?._yoast_wpseo_metadesc || page.excerpt || "",
    ],
  );
  const pageId = result.rows[0].id;
  for (const section of buildSections(page)) {
    await client.query(
      `INSERT INTO page_sections (page_id, section_key, label, section_type, sort_order, content)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)
       ON CONFLICT (page_id, section_key) DO UPDATE SET
         label = EXCLUDED.label,
         content = EXCLUDED.content,
         sort_order = EXCLUDED.sort_order,
         updated_at = now()`,
      [
        pageId,
        section.section_key,
        section.label,
        section.section_type,
        section.sort_order,
        JSON.stringify(section.content),
      ],
    );
  }

  const faqItems = FAQS[page.slug];
  if (faqItems) {
    await client.query(`DELETE FROM faqs WHERE page_id = $1`, [pageId]);
    let order = 0;
    for (const item of faqItems) {
      order += 1;
      await client.query(
        `INSERT INTO faqs (page_id, locale, question, answer, sort_order)
         VALUES ($1, $2, $3, $4, $5)`,
        [pageId, locale, item.q, item.a, order],
      );
    }
  }
}

console.log("Seeding posts…");
for (const post of posts) {
  const locale = localeForSlug(post.slug);
  await client.query(
    `INSERT INTO posts (
      wp_id, slug, locale, title, excerpt, body, featured_image, status,
      published_at, seo_title, seo_description
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,'published',$8,$9,$10)
    ON CONFLICT (slug, locale) DO UPDATE SET
      title = EXCLUDED.title,
      excerpt = EXCLUDED.excerpt,
      body = EXCLUDED.body,
      featured_image = EXCLUDED.featured_image,
      seo_title = EXCLUDED.seo_title,
      seo_description = EXCLUDED.seo_description,
      updated_at = now()`,
    [
      post.id,
      post.slug,
      locale,
      post.title,
      post.excerpt || "",
      post.content || "",
      rewriteMediaUrl(post.featuredImage || null),
      post.date ? new Date(post.date) : null,
      post.meta?._yoast_wpseo_title || post.title,
      post.meta?._yoast_wpseo_metadesc || post.excerpt || "",
    ],
  );
}

console.log("Seeding brands…");
let brandOrder = 0;
for (const brand of BRANDS) {
  brandOrder += 1;
  await client.query(
    `INSERT INTO brands (slug, name, tagline, sort_order)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (slug) DO UPDATE SET
       name = EXCLUDED.name,
       tagline = EXCLUDED.tagline,
       sort_order = EXCLUDED.sort_order,
       updated_at = now()`,
    [brand.slug, brand.name, brand.tagline, brandOrder],
  );
}

await client.end();
console.log("Seed complete.");
console.log(`Admin login: ${email} / ${password}`);
