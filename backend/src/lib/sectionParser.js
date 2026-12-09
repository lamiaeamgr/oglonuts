function decode(html = "") {
  return String(html)
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&rsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"');
}

export function stripHtml(html = "") {
  return decode(String(html))
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function looksLikeCssOrJs(text) {
  return /\{[\s\S]*\}|--[a-z-]+:|function\s*\(|const\s+|var\s+|let\s+|!important/.test(text);
}

function unique(list) {
  const out = [];
  const seen = new Set();
  for (const item of list) {
    const key = String(item || "").trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(key);
  }
  return out;
}

function extractAttrs(tag) {
  const attrs = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*"([^"]*)"/g;
  let m;
  while ((m = re.exec(tag))) attrs[m[1]] = m[2];
  return attrs;
}

/**
 * Split mirror Elementor HTML into editable plain-text sections (one per e-parent).
 */
export function parseMirrorSections(html) {
  const cleaned = String(html || "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ");

  const openRe = /<(header|section|div)\b([^>]*\be-parent\b[^>]*)>/gi;
  const opens = [...cleaned.matchAll(openRe)];
  const sections = [];

  for (let i = 0; i < opens.length; i += 1) {
    const start = opens[i].index;
    const end = i + 1 < opens.length ? opens[i + 1].index : cleaned.length;
    const openTag = `<${opens[i][1]}${opens[i][2]}>`;
    const attrs = extractAttrs(openTag);
    const chunk = cleaned.slice(start, end);
    const dataId = attrs["data-id"] || `sec-${i + 1}`;

    // Skip sticky header/nav chrome and footer-ish chunks.
    const early = chunk.slice(0, 1200).toLowerCase();
    if (
      early.includes("elementor-location-header") ||
      early.includes("elementor-nav-menu") ||
      early.includes("logo-normal") ||
      early.includes("elementor-location-footer") ||
      early.includes("useful links") ||
      early.includes("copyright")
    ) {
      // Keep hero headers that also contain a real heading + body copy.
      const hasHeroCopy =
        /id="hero"|elementor-widget-heading/i.test(chunk) &&
        /elementor-widget-text-editor|cta-button|elementor-button/i.test(chunk);
      if (!hasHeroCopy) continue;
    }

    const headings = unique(
      [...chunk.matchAll(/<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => stripHtml(m[2])),
    ).filter((t) => t.length > 1 && t.length < 180 && !looksLikeCssOrJs(t));

    const titleClasses = unique(
      [...chunk.matchAll(/class="[^"]*elementor-heading-title[^"]*"[^>]*>([\s\S]*?)<\//gi)].map((m) =>
        stripHtml(m[1]),
      ),
    ).filter((t) => t.length > 1 && t.length < 180 && !looksLikeCssOrJs(t));

    const paragraphs = unique(
      [...chunk.matchAll(/<(p)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => stripHtml(m[2])),
    ).filter((t) => t.length > 12 && t.length < 800 && !looksLikeCssOrJs(t));

    const buttons = [];
    for (const m of chunk.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const aAttrs = extractAttrs(`<a${m[1]}>`);
      const cls = aAttrs.class || "";
      if (!/(elementor-button|cta-button|e-button-base)/.test(cls)) continue;
      const label = stripHtml(m[2]);
      if (!label || label.length > 80) continue;
      buttons.push({ label, href: aAttrs.href || "" });
    }

    const images = unique(
      [...chunk.matchAll(/<img\b([^>]*)>/gi)].map((m) => {
        const imgAttrs = extractAttrs(`<img${m[1]}>`);
        return imgAttrs.src || "";
      }),
    ).filter((src) => src && !src.startsWith("data:") && !/emoji|spacer|pixel/i.test(src));

    const titles = unique([...headings, ...titleClasses]);
    if (!titles.length && !paragraphs.length && !buttons.length && !images.length) continue;

    const label = titles[0] || `Section ${sections.length + 1}`;
    if (/useful links|follow us|copyright|email us at|^call us$|^address$/i.test(label)) continue;

    const content = {
      title: titles[0] || "",
      subtitle: titles[1] || "",
      text: paragraphs[0] || "",
      text_2: paragraphs[1] || "",
      text_3: paragraphs[2] || "",
      button_1_label: buttons[0]?.label || "",
      button_1_url: buttons[0]?.href || "",
      button_2_label: buttons[1]?.label || "",
      button_2_url: buttons[1]?.href || "",
      image_1: images[0] || "",
      image_2: images[1] || "",
      image_3: images[2] || "",
    };

    // Drop empty keys to keep forms tidy.
    for (const [k, v] of Object.entries(content)) {
      if (v == null || v === "") delete content[k];
    }

    sections.push({
      section_key: `section-${dataId}-${sections.length + 1}`,
      label: label.slice(0, 80),
      block_description: label.slice(0, 120),
      section_type: /hero/i.test(chunk) || sections.length === 0 ? "hero" : "content",
      sort_order: (sections.length + 1) * 10,
      content,
    });
  }

  return sections;
}
