const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:4500";

const SECTION_SELECTOR = ".e-con.e-parent, section.elementor-section.elementor-top-section";
const FIELD_SELECTOR = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "img",
  "a.elementor-button",
  "a.cta-button-primary",
  "a.cta-button-secondary",
  "a.e-button-base",
  ".elementor-heading-title",
].join(",");
const BUTTON_SELECTOR = "a.elementor-button, a.cta-button-primary, a.cta-button-secondary, a.e-button-base";
const SKIP_SECTION = ".elementor-location-footer, footer, .elementor-posts, .elementor-widget-posts, [data-widget_type='posts'], [data-widget_type='loop-grid']";
const SLIDER_ITEM = ".swiper-slide, .slick-slide, .splide__slide, .oglo-brand-card, .logo-item, .elementor-repeater-item";
const BACKGROUND_HOST_SELECTOR = [
  "section",
  ".e-con",
  ".e-con-inner",
  ".elementor-element",
  ".elementor-container",
  ".elementor-column",
  ".elementor-widget-wrap",
  ".elementor-background-overlay",
  "[data-settings]",
  "[style*='background']",
].join(",");

function isCmsMode() {
  return new URLSearchParams(window.location.search).get("cms") === "1";
}

function cmsToken() {
  return new URLSearchParams(window.location.search).get("token") || "";
}

function absoluteMediaUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url) || url.startsWith("data:")) return url;
  return `${API_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

function cssPathKey(el, root) {
  const parts = [];
  let node = el;
  while (node && node !== root && node.nodeType === 1) {
    const parent = node.parentElement;
    if (!parent) break;
    const same = [...parent.children].filter((child) => child.tagName === node.tagName);
    parts.unshift(`${node.tagName.toLowerCase()}:${same.indexOf(node)}`);
    node = parent;
  }
  return parts.join("/");
}

function fieldType(el) {
  if (el.tagName === "IMG") return "image";
  if (el.matches?.(BUTTON_SELECTOR)) return "button";
  if (el.matches?.("h1,h2,h3,h4,h5,h6,.elementor-heading-title")) return "title";
  if (el.matches?.("p")) return "description";
  return "description";
}

function plainText(el) {
  return (el.textContent || "").replace(/\s+/g, " ").trim();
}

function extractCssUrl(value) {
  const match = String(value || "").match(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)/i);
  return (match?.[1] || match?.[2] || match?.[3] || "").trim();
}

function parseSettings(el) {
  const raw = el?.getAttribute?.("data-settings");
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    return value && typeof value === "object" ? value : null;
  } catch {
    return null;
  }
}

function backgroundImageEntries(settings) {
  if (!settings || typeof settings !== "object") return [];
  return Object.entries(settings).filter(([key, value]) => {
    if (!/background.*image|image.*background/i.test(key)) return false;
    return typeof value === "string" || (value && typeof value === "object" && !Array.isArray(value));
  });
}

function settingsImageUrl(value) {
  if (typeof value === "string") return extractCssUrl(value) || value;
  return value?.url || value?.src || "";
}

function settingsOwners(el) {
  const owners = [];
  if (el?.hasAttribute?.("data-settings")) owners.push(el);
  if (el?.matches?.(".elementor-background-overlay")) {
    const parent = el.parentElement?.closest?.("[data-settings]");
    if (parent && !owners.includes(parent)) owners.push(parent);
  }
  return owners;
}

function settingsBackgroundUrl(el) {
  const isOverlay = el.matches?.(".elementor-background-overlay");
  for (const owner of settingsOwners(el)) {
    const entries = backgroundImageEntries(parseSettings(owner));
    const preferred = entries.find(([key]) => (isOverlay ? /overlay/i.test(key) : !/overlay/i.test(key)));
    const url = settingsImageUrl(preferred?.[1]);
    if (url) return url;
  }
  return "";
}

function hasVideoBackground(el) {
  if (el.matches?.(".elementor-background-video-container, .elementor-background-video-hosted")) return true;
  return settingsOwners(el).some((owner) => {
    const settings = parseSettings(owner);
    return Object.entries(settings || {}).some(
      ([key, value]) => /background.*video|video.*background/i.test(key) && Boolean(value),
    );
  });
}

function readBackgroundValue(el) {
  const inline = extractCssUrl(el.style?.backgroundImage);
  if (inline) return inline;
  const settings = settingsBackgroundUrl(el);
  if (settings) return settings;
  try {
    return extractCssUrl(window.getComputedStyle(el).backgroundImage);
  } catch {
    return "";
  }
}

function updateBackgroundSettings(el, url) {
  const isOverlay = el.matches?.(".elementor-background-overlay");
  settingsOwners(el).forEach((owner) => {
    const settings = parseSettings(owner);
    if (!settings) return;
    const entries = backgroundImageEntries(settings);
    const matching = entries.filter(([key]) => (isOverlay ? /overlay/i.test(key) : !/overlay/i.test(key)));
    const targets = matching.length ? matching : [[isOverlay ? "background_overlay_image" : "background_image"]];
    targets.forEach(([key]) => {
      const current = settings[key];
      settings[key] =
        current && typeof current === "object" && !Array.isArray(current)
          ? { ...current, url }
          : { url, id: "" };
    });
    owner.setAttribute("data-settings", JSON.stringify(settings));
  });
}

function collectBackgroundFields(section) {
  const candidates = [
    ...(section.matches?.(BACKGROUND_HOST_SELECTOR) ? [section] : []),
    ...section.querySelectorAll(BACKGROUND_HOST_SELECTOR),
  ];
  const seen = new Set();
  return candidates
    .filter((el) => {
      if (seen.has(el)) return false;
      if (el.closest(".cms-dock, .cms-section-pin, .lang-switch, .oglo-lang-item")) return false;
      if (el.closest(SKIP_SECTION) && !section.matches(SKIP_SECTION)) return false;
      // Video settings alone are not image fields; a real CSS/settings image remains editable.
      const value = readBackgroundValue(el);
      if (!value && hasVideoBackground(el)) return false;
      if (!value) return false;
      seen.add(el);
      return true;
    })
    .map((el) => ({ el, type: "background" }));
}

function readValue(el, type) {
  if (type === "image") return el.getAttribute("src") || "";
  if (type === "background") return readBackgroundValue(el);
  if (type === "button") {
    const label = el.querySelector(".elementor-button-text");
    return {
      label: label ? plainText(label) : plainText(el),
      href: el.getAttribute("href") || "",
    };
  }
  return plainText(el);
}

function writeValue(el, type, value) {
  if (type === "image") {
    el.setAttribute("src", value);
    el.setAttribute("srcset", "");
    return;
  }
  if (type === "background") {
    const url = String(value || "").trim();
    const escaped = url.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replace(/[\r\n]/g, "");
    el.style.backgroundImage = url ? `url("${escaped}")` : "none";
    updateBackgroundSettings(el, url);
    return;
  }
  if (type === "button") {
    const label = el.querySelector(".elementor-button-text");
    if (label) label.textContent = value.label ?? "";
    else el.textContent = value.label ?? "";
    if (value.href != null) el.setAttribute("href", value.href);
    return;
  }
  el.textContent = value ?? "";
}

function ensureStyle() {
  if (document.getElementById("cms-inline-style")) return;
  const style = document.createElement("style");
  style.id = "cms-inline-style";
  style.textContent = `
    html.cms-mode, html.cms-mode body {
      overflow-x: hidden;
    }
    .cms-section-pin {
      position: fixed;
      z-index: 100000;
      width: 42px;
      height: 42px;
      margin: 0;
      border: 0;
      border-radius: 999px;
      background: #ff182a;
      color: #ffed00;
      box-shadow: 0 10px 28px rgba(0,0,0,.28);
      cursor: pointer;
      display: grid;
      place-items: center;
      padding: 0;
      line-height: 0;
      pointer-events: auto;
      transform: translate(-50%, 0);
    }
    .cms-section-pin svg {
      display: block;
      width: 18px;
      height: 18px;
      margin: 0;
      transform: none;
    }
    .cms-section-pin:hover,
    .cms-section-pin.is-open {
      transform: translate(-50%, 0) scale(1.08);
      box-shadow: 0 12px 30px rgba(255,24,42,.4);
    }
    .cms-section-host.cms-section-open {
      outline: 2px solid #ff182a;
      outline-offset: -2px;
    }
    .cms-section-host.cms-section-open .cms-field-hot {
      outline: 1px dashed rgba(255,24,42,.55);
      outline-offset: 2px;
    }
    .cms-dock {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      width: min(420px, 100vw);
      z-index: 100002;
      background: #fff;
      border-left: 1px solid #e6e8ec;
      box-shadow: -18px 0 50px rgba(16,24,40,.18);
      display: flex;
      flex-direction: column;
      font-family: "DM Sans", system-ui, sans-serif;
    }
    .cms-dock-head {
      padding: 16px 18px;
      border-bottom: 1px solid #e6e8ec;
      display: flex;
      align-items: start;
      justify-content: space-between;
      gap: 12px;
    }
    .cms-dock-head h3 {
      margin: 0;
      font-family: "Lilita One", "DM Sans", sans-serif;
      color: #ff182a;
      font-size: 1.35rem;
    }
    .cms-dock-head p {
      margin: 4px 0 0;
      color: #667085;
      font-size: .85rem;
    }
    .cms-dock-body {
      padding: 16px 18px;
      overflow: auto;
      flex: 1;
    }
    .cms-dock label {
      display: block;
      margin: 0 0 6px;
      font-size: .85rem;
      font-weight: 700;
    }
    .cms-dock input,
    .cms-dock textarea {
      width: 100%;
      box-sizing: border-box;
      border: 1px solid #e6e8ec;
      border-radius: 10px;
      padding: 10px 12px;
      margin-bottom: 14px;
      font: inherit;
    }
    .cms-field-card {
      border: 1px solid #e6e8ec;
      border-radius: 14px;
      padding: 12px;
      margin-bottom: 12px;
      background: #fafbfc;
    }
    .cms-field-card .cms-type {
      display: inline-block;
      margin-bottom: 8px;
      font-size: .72rem;
      font-weight: 700;
      color: #0861c5;
      text-transform: uppercase;
      letter-spacing: .04em;
    }
    .cms-img-preview {
      width: 100%;
      height: 140px;
      object-fit: cover;
      border-radius: 10px;
      margin-bottom: 10px;
      background: #eef1f5;
      display: block;
    }
    .cms-img-preview.empty {
      display: grid;
      place-items: center;
      color: #667085;
      font-size: .85rem;
      border: 1px dashed #d0d5dd;
    }
    .cms-upload-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #fff;
      border: 1px solid #e6e8ec !important;
      border-radius: 999px !important;
      padding: 8px 12px !important;
      margin-bottom: 10px;
      font-weight: 700;
      cursor: pointer;
    }
    .cms-dock-actions {
      padding: 14px 18px;
      border-top: 1px solid #e6e8ec;
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }
    .cms-dock button {
      border: 0;
      border-radius: 999px;
      padding: 10px 14px;
      font-weight: 700;
      cursor: pointer;
    }
    .cms-save { background: #ff182a; color: #ffed00; }
    .cms-cancel { background: #f2f4f7; color: #161616; }
    .cms-add-slide {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      min-height: 88px;
      border: 2px dashed #ff182a;
      border-radius: 16px;
      background: rgba(255,237,0,.35);
      color: #161616;
      font-weight: 700;
      cursor: pointer;
      margin: 12px 0;
    }
    .cms-toast {
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 100003;
      background: #0861c5;
      color: #fff;
      padding: 10px 14px;
      border-radius: 999px;
      font-family: "DM Sans", system-ui, sans-serif;
      font-weight: 700;
      box-shadow: 0 10px 30px rgba(0,0,0,.18);
    }
    .cms-pin-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 99999;
    }
  `;
  document.head.appendChild(style);
}

function toast(message) {
  document.querySelector(".cms-toast")?.remove();
  const el = document.createElement("div");
  el.className = "cms-toast";
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1800);
}

function closeDock() {
  document.querySelector(".cms-dock")?.remove();
  document.querySelectorAll(".cms-section-open").forEach((el) => el.classList.remove("cms-section-open"));
  document.querySelectorAll(".cms-field-hot").forEach((el) => el.classList.remove("cms-field-hot"));
  document.querySelectorAll(".cms-section-pin.is-open").forEach((el) => el.classList.remove("is-open"));
}

function sectionLabel(section, index) {
  const heading = section.querySelector("h1,h2,h3,.elementor-heading-title");
  const text = heading ? plainText(heading).slice(0, 48) : "";
  return text || `Section ${index + 1}`;
}

function collectSections(root) {
  const nodes = [...root.querySelectorAll(SECTION_SELECTOR)];
  return nodes.filter((section) => {
    if (section.matches(SKIP_SECTION) || section.closest(SKIP_SECTION)) return false;
    if (section.closest(".cms-dock")) return false;
    // Keep only outermost parents (avoid nested e-parent).
    if (section.parentElement?.closest(SECTION_SELECTOR)) return false;
    return true;
  });
}

function collectFields(section) {
  const nodes = [...section.querySelectorAll(FIELD_SELECTOR)];
  const seen = new Set();
  const contentFields = nodes
    .filter((el) => {
      if (seen.has(el)) return false;
      if (el.closest(".cms-dock, .cms-section-pin, .lang-switch, .oglo-lang-item")) return false;
      if (el.tagName !== "IMG" && el.closest(SKIP_SECTION) && !section.matches(SKIP_SECTION)) return false;
      if (el.matches(".elementor-heading-title") && el.parentElement?.closest("h1,h2,h3,h4,h5,h6")) return false;
      if (!["image", "button"].includes(fieldType(el)) && !plainText(el)) return false;
      seen.add(el);
      return true;
    })
    .map((el) => ({ el, type: fieldType(el) }));
  return [...contentFields, ...collectBackgroundFields(section)];
}

function findSliderHost(section) {
  return (
    section.querySelector(".swiper-wrapper, .slick-track, .splide__list, .oglo-brands-track, .logo-strip") ||
    null
  );
}

function collectSliderItems(host) {
  if (!host) return [];
  const items = [...host.children].filter((child) => child.matches(SLIDER_ITEM) || child.querySelector("img"));
  return items.length ? items : [...host.children];
}

export function applyOverrides(root, overrides = {}) {
  const contentFields = [...new Set([...root.querySelectorAll(FIELD_SELECTOR), ...root.querySelectorAll("img")])].map(
    (el) => ({ el, type: fieldType(el) }),
  );
  const all = [...contentFields, ...collectBackgroundFields(root)];
  const seen = new Set();
  all.forEach(({ el, type }) => {
    if (seen.has(el)) return;
    seen.add(el);
    const key = cssPathKey(el, root);
    el.dataset.cmsKey = key;
    const patch = overrides[key];
    if (!patch) return;
    writeValue(el, patch.type || type, patch.value);
  });
  Object.values(overrides).forEach((patch) => {
    if (patch?.type !== "slide-add") return;
    // slide-add entries are visual-only until a richer media library exists
  });
}

async function saveOverride(pageId, key, type, value, overrides) {
  overrides[key] = { type, value };
  const res = await fetch(`${API_URL}/api/admin/pages/${pageId}/overrides`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cmsToken()}`,
    },
    body: JSON.stringify({ key, type, value }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Erreur d’enregistrement");
  }
  return overrides;
}

function openSectionDock(section, index, pageId, root, overrides, onSaved) {
  closeDock();
  section.classList.add("cms-section-open");
  const fields = collectFields(section);
  fields.forEach(({ el }) => el.classList.add("cms-field-hot"));

  const dock = document.createElement("div");
  dock.className = "cms-dock";
  dock.innerHTML = `
    <div class="cms-dock-head">
      <div>
        <h3>${sectionLabel(section, index)}</h3>
        <p>Texte simple uniquement — le style de la section est conservé.</p>
      </div>
      <button type="button" class="cms-cancel" data-close>Fermer</button>
    </div>
    <div class="cms-dock-body"></div>
    <div class="cms-dock-actions">
      <button type="button" class="cms-cancel" data-close>Annuler</button>
      <button type="button" class="cms-save" data-save>Enregistrer</button>
    </div>
  `;
  const body = dock.querySelector(".cms-dock-body");

  const drafts = fields.map(({ el, type }) => {
    const key = el.dataset.cmsKey || cssPathKey(el, root);
    el.dataset.cmsKey = key;
    const current = readValue(el, type);
    const card = document.createElement("div");
    card.className = "cms-field-card";
    if (type === "image" || type === "background") {
      const safe = String(current || "").replaceAll('"', "&quot;");
      const previewSrc = absoluteMediaUrl(current).replaceAll('"', "&quot;");
      const category = type === "background" ? "Background image" : "Image";
      card.innerHTML = `
        <span class="cms-type">${category}</span>
        ${
          current
            ? `<img class="cms-img-preview" data-role="preview" src="${previewSrc}" alt="" />`
            : `<div class="cms-img-preview empty" data-role="preview">Aucune image</div>`
        }
        <label class="cms-upload-btn">
          Upload image
          <input type="file" accept="image/*" data-role="upload" hidden />
        </label>
        <label>URL</label>
        <input data-role="value" value="${safe}" placeholder="https://…" />
      `;
      const valueInput = card.querySelector('[data-role="value"]');
      const syncPreview = (url) => {
        const live = card.querySelector('[data-role="preview"]');
        if (!live) return;
        if (!url) {
          if (live.tagName === "IMG") {
            const empty = document.createElement("div");
            empty.className = "cms-img-preview empty";
            empty.dataset.role = "preview";
            empty.textContent = "Aucune image";
            live.replaceWith(empty);
          } else {
            live.textContent = "Aucune image";
          }
          return;
        }
        const abs = absoluteMediaUrl(url);
        if (live.tagName !== "IMG") {
          const img = document.createElement("img");
          img.className = "cms-img-preview";
          img.dataset.role = "preview";
          img.alt = "";
          img.src = abs;
          live.replaceWith(img);
        } else {
          live.src = abs;
        }
      };
      valueInput?.addEventListener("input", () => syncPreview(valueInput.value.trim()));
      card.querySelector('[data-role="upload"]')?.addEventListener("change", async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const form = new FormData();
        form.append("file", file);
        form.append("title", file.name);
        try {
          const res = await fetch(`${API_URL}/api/admin/media/upload`, {
            method: "POST",
            headers: { Authorization: `Bearer ${cmsToken()}` },
            body: form,
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || "Upload failed");
          const url = data.url || data.asset?.url || "";
          valueInput.value = url;
          syncPreview(url);
          toast("Image uploadée");
        } catch (err) {
          toast(err.message || "Upload failed");
        }
      });
    } else if (type === "button") {
      card.innerHTML = `
        <span class="cms-type">Button</span>
        <label>Text</label>
        <input data-role="label" value="${String(current.label || "").replaceAll('"', "&quot;")}" />
        <label>Link</label>
        <input data-role="href" value="${String(current.href || "").replaceAll('"', "&quot;")}" />
      `;
    } else {
      const rows = String(current).length > 80 ? 4 : 2;
      const category = type === "title" ? "Title" : "Description";
      card.innerHTML = `
        <span class="cms-type">${category}</span>
        <label>Content</label>
        <textarea data-role="value" rows="${rows}"></textarea>
      `;
      card.querySelector('[data-role="value"]').value = current;
    }
    body.appendChild(card);
    return { el, type, key, card };
  });

  const sliderHost = findSliderHost(section);
  if (sliderHost) {
    const add = document.createElement("button");
    add.type = "button";
    add.className = "cms-add-slide";
    add.innerHTML = `<span style="font-size:1.4rem;line-height:1">+</span> Ajouter un élément`;
    add.addEventListener("click", async () => {
      const sample = collectSliderItems(sliderHost)[0];
      if (!sample) {
        toast("Aucun modèle d’élément trouvé");
        return;
      }
      const clone = sample.cloneNode(true);
      clone.querySelectorAll("img").forEach((img) => {
        img.removeAttribute("srcset");
        img.setAttribute("src", "");
        img.setAttribute("alt", "Nouvel élément");
      });
      clone.querySelectorAll("h1,h2,h3,h4,h5,h6,p,span,a").forEach((node) => {
        if (node.children.length === 0) node.textContent = "Nouveau";
      });
      clone.classList.add("cms-new-slide");
      sliderHost.appendChild(clone);
      const key = `slide-add:${cssPathKey(sliderHost, root)}:${Date.now()}`;
      try {
        await saveOverride(pageId, key, "slide-add", { html: clone.outerHTML }, overrides);
        onSaved?.(overrides);
        toast("Élément ajouté");
        openSectionDock(section, index, pageId, root, overrides, onSaved);
      } catch (err) {
        toast(err.message || "Erreur");
      }
    });
    body.appendChild(add);
  }

  if (!drafts.length && !sliderHost) {
    body.innerHTML = `<p style="color:#667085">Aucun champ texte/image/bouton éditable dans cette section. Les contenus gérés ailleurs (posts, FAQ, marques) s’éditent dans le back-office.</p>`;
  }

  document.body.appendChild(dock);
  dock.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeDock());
  });
  dock.querySelector("[data-save]").addEventListener("click", async () => {
    try {
      for (const draft of drafts) {
        let value;
        if (draft.type === "button") {
          value = {
            label: draft.card.querySelector('[data-role="label"]').value,
            href: draft.card.querySelector('[data-role="href"]').value,
          };
        } else {
          value = draft.card.querySelector('[data-role="value"]').value;
        }
        writeValue(draft.el, draft.type, value);
        await saveOverride(pageId, draft.key, draft.type, value, overrides);
      }
      onSaved?.(overrides);
      toast("Section enregistrée");
      closeDock();
    } catch (err) {
      toast(err.message || "Erreur");
    }
  });
}

function pencilSvg() {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M13.5 6.5l3 3" stroke="currentColor" stroke-width="2"/></svg>`;
}

export async function mountInlineEditor(root) {
  if (!root) return () => {};
  ensureStyle();
  document.documentElement.classList.toggle("cms-mode", isCmsMode());

  const route = window.location.pathname.replace(/\/$/, "") || "/";
  let pageMeta = null;
  let overrides = {};

  try {
    const res = await fetch(`${API_URL}/api/public/pages/by-route?route=${encodeURIComponent(route)}`);
    if (res.ok) {
      const data = await res.json();
      pageMeta = data.page;
      overrides = data.page?.content_overrides || {};
    }
  } catch {
    // Site still works without API.
  }

  applyOverrides(root, overrides);
  if (!isCmsMode() || !pageMeta?.id || !cmsToken()) {
    return () => closeDock();
  }

  const cleanups = [];
  const sections = collectSections(root);
  const pins = [];

  function placePins() {
    pins.forEach(({ section, pin }) => {
      const rect = section.getBoundingClientRect();
      const visible = rect.bottom > 48 && rect.top < window.innerHeight - 24;
      pin.style.display = visible ? "grid" : "none";
      if (!visible) return;
      const top = Math.min(Math.max(rect.top + 16, 12), window.innerHeight - 56);
      pin.style.top = `${top}px`;
      pin.style.left = `${rect.left + rect.width / 2}px`;
    });
  }

  sections.forEach((section, index) => {
    section.classList.add("cms-section-host");

    const pin = document.createElement("button");
    pin.type = "button";
    pin.className = "cms-section-pin";
    pin.title = "Modifier la section";
    pin.setAttribute("aria-label", "Modifier la section");
    pin.innerHTML = pencilSvg();
    pin.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      pins.forEach((item) => item.pin.classList.remove("is-open"));
      pin.classList.add("is-open");
      openSectionDock(section, index, pageMeta.id, root, overrides, (next) => {
        overrides = next;
      });
    });
    document.body.appendChild(pin);
    pins.push({ section, pin });
    cleanups.push(() => {
      pin.remove();
      section.classList.remove("cms-section-host", "cms-section-open");
    });
  });

  placePins();
  const onScroll = () => placePins();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  cleanups.push(() => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeDock();
  });

  return () => {
    closeDock();
    cleanups.forEach((fn) => fn());
    document.documentElement.classList.remove("cms-mode");
  };
}
