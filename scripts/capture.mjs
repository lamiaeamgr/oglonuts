import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "mirror");
const htmlDir = path.join(outDir, "pages");
fs.mkdirSync(htmlDir, { recursive: true });

const pages = [
  ["home", "https://oglonuts.com/", "/"],
  ["brands", "https://oglonuts.com/brands/", "/brands"],
  ["b2b", "https://oglonuts.com/b2b-services/", "/b2b-services"],
  ["private-label", "https://oglonuts.com/b2b-services/private-label/", "/b2b-services/private-label"],
  ["roasting", "https://oglonuts.com/b2b-services/roasting-as-service/", "/b2b-services/roasting-as-service"],
  ["export", "https://oglonuts.com/b2b-services/export-distribution/", "/b2b-services/export-distribution"],
  ["about", "https://oglonuts.com/about-us/", "/about-us"],
  ["news", "https://oglonuts.com/news-media/", "/news-media"],
  ["contact", "https://oglonuts.com/contact-us/", "/contact-us"],
  ["gulfood", "https://oglonuts.com/oglonuts-at-gulfood-2026/", "/oglonuts-at-gulfood-2026"],
  ["crunch", "https://oglonuts.com/oglonuts-moroccan-crunch-goes-global/", "/oglonuts-moroccan-crunch-goes-global"],
  ["sial", "https://oglonuts.com/oglo-nuts-at-sial-paris-2026-five-days-of-moroccan-snacks-and-fruitful-meetings/", "/oglo-nuts-at-sial-paris-2026-five-days-of-moroccan-snacks-and-fruitful-meetings"],
  ["fr-home", "https://oglonuts.com/fr/accueil/", "/fr/accueil"],
  ["fr-brands", "https://oglonuts.com/fr/nos-marques/", "/fr/nos-marques"],
  ["fr-b2b", "https://oglonuts.com/fr/services-b2b/", "/fr/services-b2b"],
  ["fr-private", "https://oglonuts.com/fr/services-b2b/marque-de-distributeur/", "/fr/services-b2b/marque-de-distributeur"],
  ["fr-roast", "https://oglonuts.com/fr/services-b2b/torrefaction-a-facon/", "/fr/services-b2b/torrefaction-a-facon"],
  ["fr-export", "https://oglonuts.com/fr/services-b2b/export-et-distribution/", "/fr/services-b2b/export-et-distribution"],
  ["fr-about", "https://oglonuts.com/fr/a-propos/", "/fr/a-propos"],
  ["fr-news", "https://oglonuts.com/fr/actualites/", "/fr/actualites"],
  ["fr-contact", "https://oglonuts.com/fr/contactez-nous/", "/fr/contactez-nous"],
  ["es-home", "https://oglonuts.com/es/inicio/", "/es/inicio"],
  ["es-brands", "https://oglonuts.com/es/nuestras-marcas/", "/es/nuestras-marcas"],
  ["es-b2b", "https://oglonuts.com/es/servicios-b2b/", "/es/servicios-b2b"],
  ["es-private", "https://oglonuts.com/es/servicios-b2b/marca-propia/", "/es/servicios-b2b/marca-propia"],
  ["es-roast", "https://oglonuts.com/es/servicios-b2b/servicio-de-tostado/", "/es/servicios-b2b/servicio-de-tostado"],
  ["es-export", "https://oglonuts.com/es/servicios-b2b/exportacion-y-distribucion/", "/es/servicios-b2b/exportacion-y-distribucion"],
  ["es-about", "https://oglonuts.com/es/quienes-somos/", "/es/quienes-somos"],
  ["es-news", "https://oglonuts.com/es/noticias/", "/es/noticias"],
  ["es-contact", "https://oglonuts.com/es/contacto/", "/es/contacto"],
  ["ru-home", "https://oglonuts.com/ru/glavnaya/", "/ru/glavnaya"],
  ["ru-brands", "https://oglonuts.com/ru/nashi-brendy/", "/ru/nashi-brendy"],
  ["ru-b2b", "https://oglonuts.com/ru/b2b-uslugi/", "/ru/b2b-uslugi"],
  ["ru-private", "https://oglonuts.com/ru/b2b-uslugi/sobstvennaya-torgovaya-marka/", "/ru/b2b-uslugi/sobstvennaya-torgovaya-marka"],
  ["ru-roast", "https://oglonuts.com/ru/b2b-uslugi/kontraktnaya-obzharka/", "/ru/b2b-uslugi/kontraktnaya-obzharka"],
  ["ru-export", "https://oglonuts.com/ru/b2b-uslugi/eksport-i-distribuciya/", "/ru/b2b-uslugi/eksport-i-distribuciya"],
  ["ru-about", "https://oglonuts.com/ru/o-kompanii/", "/ru/o-kompanii"],
  ["ru-news", "https://oglonuts.com/ru/novosti/", "/ru/novosti"],
  ["ru-contact", "https://oglonuts.com/ru/kontakty/", "/ru/kontakty"],
];

const localPaths = new Set(pages.map((p) => p[2]));

function rewriteLinks(html) {
  return html.replace(/href="(https:\/\/oglonuts\.com)?(\/[^"]*)"/g, (full, _origin, hrefPath) => {
    if (!hrefPath || hrefPath.startsWith("/wp-") || hrefPath.startsWith("/wp-content") || hrefPath.startsWith("/wp-json") || hrefPath.startsWith("/feed")) {
      return full;
    }
    const clean = hrefPath.split("#")[0].split("?")[0].replace(/\/$/, "") || "/";
    const hash = hrefPath.includes("#") ? "#" + hrefPath.split("#")[1] : "";
    if (localPaths.has(clean) || clean === "/") {
      return `href="${clean}${hash}"`;
    }
    return full;
  });
}

function hydrate(html) {
  html = html.replace(/\selementor-invisible\b/g, "");
  html = html.replace(/class="([^"]*\be-con\b[^"]*)"/g, (match, cls) => {
    if (cls.includes("e-lazyloaded") || cls.includes("e-no-lazyload")) return match;
    return `class="${cls} e-lazyloaded"`;
  });
  html = html.replace(
    /(<[^>]*data-settings="[^"]*background_video_link[^"]*"[^>]*>[\s\S]*?<video\b[^>]*class="[^"]*elementor-background-video-hosted[^"]*"[^>]*)(>)/g,
    (match, start, end) => {
      const settings = match.match(/background_video_link&quot;:&quot;([^&]+)&quot;/);
      if (!settings || start.includes(" src=")) return match;
      const raw = settings[1].replace(/\\\//g, "/");
      const src = /^https?:\/\//.test(raw) ? raw : "https://oglonuts.com" + raw;
      return `${start} src="${src}"${end}`;
    },
  );
  return html;
}

function extract(html) {
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [, ""])[1].replace(/&amp;/g, "&");
  const bodyClass = (html.match(/<body[^>]*class="([^"]*)"/i) || [, ""])[1];
  const head = html.slice(html.indexOf("<head"), html.indexOf("</head>"));
  const styles = [...head.matchAll(/<link[^>]+rel=['"]stylesheet['"][^>]*>/gi)]
    .map((tag) => {
      const href = (tag[0].match(/href=['"]([^'"]+)['"]/) || [])[1];
      const media = (tag[0].match(/media=['"]([^'"]+)['"]/) || [, "all"])[1];
      return href ? { href: href.replace(/&amp;/g, "&"), media } : null;
    })
    .filter(Boolean);
  const inline = [...head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
    .map((m) => m[1])
    .filter((css) => !css.includes("background-image: none !important"))
    .join("\n");
  const body = html.slice(html.indexOf("<body"), html.lastIndexOf("</body>"));
  const inner = body.replace(/^<body[^>]*>/, "");
  return { title, bodyClass, styles, inline, inner };
}

const manifest = [];

for (const [id, url, route] of pages) {
  process.stdout.write(`GET ${url}\n`);
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 OgloMirror" } });
  if (!res.ok) {
    console.error("FAIL", res.status, url);
    continue;
  }
  const raw = await res.text();
  const page = extract(raw);
  let html = `<style id="mirror-inline-${id}">${page.inline}</style>\n${page.inner}`;
  html = rewriteLinks(hydrate(html));
  fs.writeFileSync(path.join(htmlDir, `${id}.html`), html);
  manifest.push({
    id,
    route,
    title: page.title,
    bodyClass: page.bodyClass,
    styles: page.styles,
    file: `/mirror/pages/${id}.html`,
  });
  console.log(" saved", id, page.styles.length, "styles", html.length);
}

fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log("pages", manifest.length);
