import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { mountDirectContacts } from "./cms/directContacts.js";
import { mountInlineEditor } from "./cms/inlineEditor.js";
import { mountLanguageMenus } from "./cms/languageMenu.js";
import { mountPrivateLabelStepper } from "./cms/privateLabelStepper.js";

const SKIP_SRC = /googletagmanager|google-analytics|gtag|google-site-kit|hostinger|googlesitekit|emoji-release|wp-emoji/i;

/** Resolve app-relative assets under Vite `base` (e.g. /oglonuts/ on GitHub Pages). */
function withBase(path) {
  if (!path || /^https?:\/\//i.test(path)) return path;
  const base = import.meta.env.BASE_URL || "/";
  return `${base}${String(path).replace(/^\//, "")}`;
}

function repairVideos(root) {
  root.querySelectorAll("video.elementor-background-video-hosted").forEach((video) => {
    const parent = video.closest("[data-settings*='background_video_link']");
    if (!parent) return;
    let settings;
    try {
      settings = JSON.parse(parent.getAttribute("data-settings").replace(/&quot;/g, '"'));
    } catch {
      return;
    }
    const raw = String(settings.background_video_link || "").replace(/\\\//g, "/");
    if (!raw) return;
    const src = /^https?:\/\//.test(raw) ? raw : `https://oglonuts.com${raw}`;
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    if (video.getAttribute("src") !== src) video.src = src;
    video.play().catch(() => {});
  });
}

const B2B_MENU_ORDER = [
  /private-label|marque-de-distributeur|marca-propia|sobstvennaya/i,
  /roasting|torrefaction|tostado|obzharka/i,
  /export/i,
];

function normalizeB2bMenus(root) {
  root.querySelectorAll(".elementor-nav-menu").forEach((menu) => {
    [...menu.children].forEach((item) => {
      const sub = item.querySelector(":scope > ul.sub-menu, :scope > ul");
      if (!sub) return;
      const href = item.querySelector(":scope > a")?.getAttribute("href") || "";
      const label = item.querySelector(":scope > a")?.textContent || "";
      if (!/b2b|services-b2b/i.test(href + label)) return;
      const items = [...sub.children];
      if (items.length < 2) return;
      items
        .map((li) => {
          const link = li.querySelector("a")?.getAttribute("href") || "";
          const rank = B2B_MENU_ORDER.findIndex((re) => re.test(link));
          return { li, rank: rank < 0 ? 99 : rank };
        })
        .sort((a, b) => a.rank - b.rank)
        .forEach(({ li }) => sub.appendChild(li));
    });
  });
}

const CTA_BTN =
  ".elementor-button, .cta-button-primary, .e-button-base, .elementor-social-icon";
const CTA_CONTENT_BLOCK =
  ".elementor-widget-text-editor, .elementor-widget-heading, .elementor-widget-image, .elementor-widget-form, .elementor-loop-container, .elementor-widget-loop-grid, .swiper, .elementor-widget-video, .elementor-widget-image-carousel";

function isCtaRow(el) {
  if (!el) return false;
  if (
    el.matches(
      ".elementor-widget-button, .elementor-widget-social-icons, a.cta-button-primary, a.e-button-base",
    )
  ) {
    return true;
  }
  if (!el.matches(".e-con")) return false;
  if (el.querySelector(CTA_CONTENT_BLOCK)) return false;
  return !!el.querySelector(CTA_BTN);
}

function collapseSpacer(spacer) {
  /* display:none — zero height still consumes parent flex gap */
  spacer.style.setProperty("display", "none", "important");
}

function ctaGapTargetPx() {
  const rootFs = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return 1.15 * rootFs;
}

/** Align dropdown + hero copy with the homepage type system. */
function normalizeTypography(root) {
  root
    .querySelectorAll(
      ".elementor-nav-menu--main ul.sub-menu a, .elementor-nav-menu--main ul.elementor-nav-menu--dropdown a",
    )
    .forEach((link) => {
      link.style.setProperty("font-family", '"Lilita One", sans-serif', "important");
      link.style.setProperty("font-size", "1.2rem", "important");
      link.style.setProperty("font-weight", "400", "important");
      link.style.setProperty("line-height", "1.15", "important");
      link.style.setProperty("letter-spacing", "0.01em", "important");
      link.style.setProperty("color", "#0861c5", "important");
      link.style.setProperty("padding", "0.8rem 1.25rem", "important");
    });

  root.querySelectorAll(".right-mail-title").forEach((el) => {
    el.style.setProperty("font-family", '"Lilita One", sans-serif', "important");
    el.style.setProperty("font-size", "1.2rem", "important");
    el.style.setProperty("line-height", "1.15", "important");
    el.style.setProperty("font-weight", "400", "important");
  });

  /* Hide redundant subtitles that only repeat the title */
  root.querySelectorAll(".right-mail-title").forEach((title) => {
    const sub = title.parentElement?.querySelector(".right-mail-subtitle");
    if (!sub) return;
    const norm = (s) =>
      s
        .replace(/&amp;/gi, " and ")
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9]+/gi, " ")
        .trim()
        .toLowerCase();
    if (norm(title.textContent) === norm(sub.textContent)) {
      sub.classList.add("is-duplicate");
    }
  });

  root.querySelectorAll(".elementor h1").forEach((h1) => {
    let node = h1.closest(".elementor-widget, [data-element_type='widget']") || h1.closest(".elementor-element");
    let found = null;
    while (node && !found) {
      let el = node.nextElementSibling;
      while (el) {
        if (el.matches?.(".elementor-widget-spacer")) {
          el = el.nextElementSibling;
          continue;
        }
        const text = el.matches?.(".elementor-widget-text-editor")
          ? el
          : el.querySelector?.(":scope > .elementor-widget-text-editor");
        if (text) {
          found = text;
          break;
        }
        break;
      }
      node = node.parentElement?.closest?.(".elementor-element") || null;
      if (node && !node.closest?.(".elementor")) break;
    }
    found?.querySelectorAll("p").forEach((p) => {
      p.style.setProperty("font-size", "var(--oglo-p-lg)", "important");
      p.style.setProperty("line-height", "var(--oglo-lh)", "important");
      p.style.setProperty("font-family", '"DM Sans", sans-serif', "important");
    });
  });
}

/** Equal height + vertically centered label on yellow / gray CTA pills. */
function normalizeButtons(root) {
  /* Snack-move Elementor buttons share Lilita + CTA metrics */
  root.querySelectorAll(".elementor-element-fd0f878 .elementor-button").forEach((btn) => {
    btn.style.setProperty("font-family", '"Lilita One", sans-serif', "important");
    btn.style.setProperty("font-size", "1.15rem", "important");
    btn.querySelector(".elementor-button-text")?.style.setProperty(
      "font-family",
      '"Lilita One", sans-serif',
      "important",
    );
  });

  root.querySelectorAll("a.cta-button-primary, a.cta-button-secondary, a.e-button-base").forEach((btn) => {
    if (btn.matches(".right-mail-btn")) return;
    const isSecondary = btn.classList.contains("cta-button-secondary");
    btn.style.setProperty("display", "inline-flex", "important");
    btn.style.setProperty("align-items", "center", "important");
    btn.style.setProperty("justify-content", "center", "important");
    btn.style.setProperty("height", "3.25rem", "important");
    btn.style.setProperty("min-height", "3.25rem", "important");
    btn.style.setProperty("max-height", "3.25rem", "important");
    /* Optical center for Lilita One (glyphs sit high in the em-box) */
    btn.style.setProperty("padding-top", "0.7rem", "important");
    btn.style.setProperty("padding-bottom", "0.45rem", "important");
    btn.style.setProperty("padding-left", "1.75rem", "important");
    btn.style.setProperty("padding-right", "1.75rem", "important");
    btn.style.setProperty("--padding-top", "0.7rem", "important");
    btn.style.setProperty("--padding-bottom", "0.45rem", "important");
    btn.style.setProperty("line-height", "1", "important");
    btn.style.setProperty("white-space", "nowrap", "important");
    btn.style.setProperty("font-size", "1.15rem", "important");
    btn.style.setProperty("font-family", '"Lilita One", sans-serif', "important");
    btn.style.setProperty("box-sizing", "border-box", "important");
    btn.style.setProperty("text-align", "center", "important");
    /* 3D ledge inside the box so yellow/gray share the same outer height */
    btn.style.setProperty("box-shadow", "none", "important");
    btn.style.setProperty("border-style", "solid", "important");
    btn.style.setProperty("border-width", "1px 1px 5px 1px", "important");
    btn.style.setProperty(
      "border-color",
      isSecondary ? "#aeaeae" : "#ca9700",
      "important",
    );
  });

  /* Catalogue / hero CTA rows: lock siblings to the same cross-axis size */
  root
    .querySelectorAll(
      ".elementor-element-d0ff39f, .elementor-element-e5b09d3, .elementor-element-f06715b",
    )
    .forEach((row) => {
      const buttons = [
        ...row.querySelectorAll(
          ":scope > a.cta-button-primary, :scope > a.cta-button-secondary, :scope a.cta-button-primary, :scope a.cta-button-secondary",
        ),
      ];
      if (buttons.length < 2) return;
      row.style.setProperty("align-items", "center", "important");
      buttons.forEach((btn) => {
        btn.style.setProperty("height", "3.25rem", "important");
        btn.style.setProperty("min-height", "3.25rem", "important");
        btn.style.setProperty("max-height", "3.25rem", "important");
      });
    });
}

/** Unify paragraph → CTA visual gap (~1.15rem) across Elementor layouts. */
function normalizeCtaGaps(root) {
  const targetPx = ctaGapTargetPx();

  root.querySelectorAll(".elementor-widget-text-editor").forEach((te) => {
    let el = te.nextElementSibling;
    const spacers = [];
    while (el?.matches?.(".elementor-widget-spacer")) {
      spacers.push(el);
      el = el.nextElementSibling;
    }
    if (!isCtaRow(el)) return;

    spacers.forEach(collapseSpacer);

    te.style.setProperty("padding-bottom", "0px", "important");
    te.style.setProperty("--padding-bottom", "0px", "important");
    te.style.setProperty("margin-bottom", "0px", "important");

    const isButtonLink = el.matches?.("a.cta-button-primary, a.cta-button-secondary, a.e-button-base");
    if (!isButtonLink) {
      /* Only strip outer padding on wrappers — never on the button face */
      el.style.setProperty("padding-top", "0px", "important");
      el.style.setProperty("--padding-top", "0px", "important");
      el.style.setProperty("align-items", "flex-start", "important");
      el.style.setProperty("min-height", "0px", "important");

      el.querySelectorAll(":scope > .elementor-element").forEach((child, index) => {
        if (index > 0) return;
        child.style.setProperty("padding-top", "0px", "important");
        child.style.setProperty("--padding-top", "0px", "important");
        child.style.setProperty("margin-top", "0px", "important");
      });
    }

    const p = te.querySelector("p") || te;
    const btn = el.querySelector(CTA_BTN) || el;

    /* Force layout after stripping pad/spacers before measuring */
    void el.offsetHeight;

    const gap = btn.getBoundingClientRect().top - p.getBoundingClientRect().bottom;
    const delta = targetPx - gap;
    if (Math.abs(delta) <= 1.5) return;
    const cur = parseFloat(getComputedStyle(el).marginTop) || 0;
    /* Negative margin pulls CTAs up when parent flex-gap alone is too large */
    el.style.setProperty("margin-top", `${cur + delta}px`, "important");
  });
}

function mountSlideshows(root) {
  const timers = [];
  root.querySelectorAll('[data-settings*="background_slideshow_gallery"]').forEach((el) => {
    if (el.querySelector(":scope > .elementor-background-slideshow")) return;
    let settings;
    try {
      settings = JSON.parse(el.getAttribute("data-settings").replace(/&quot;/g, '"'));
    } catch {
      return;
    }
    const gallery = settings.background_slideshow_gallery || [];
    if (!gallery.length) return;

    const wrap = document.createElement("div");
    wrap.className = "elementor-background-slideshow";
    wrap.setAttribute("aria-hidden", "true");
    gallery.forEach((item, index) => {
      const slide = document.createElement("div");
      slide.className = "elementor-background-slideshow__slide__image";
      slide.style.backgroundImage = `url("${item.url}")`;
      slide.style.position = "absolute";
      slide.style.inset = "0";
      slide.style.opacity = index === 0 ? "1" : "0";
      slide.style.transition = `opacity ${Number(settings.background_slideshow_transition_duration) || 750}ms ease`;
      wrap.appendChild(slide);
    });
    el.insertBefore(wrap, el.firstChild);

    const slides = [...wrap.children];
    let index = 0;
    const hold = Number(settings.background_slideshow_slide_duration) || 2000;
    timers.push(
      setInterval(() => {
        slides[index].style.opacity = "0";
        index = (index + 1) % slides.length;
        slides[index].style.opacity = "1";
      }, hold),
    );
  });
  return timers;
}

function normalize(pathname) {
  if (!pathname || pathname === "/") return "/";
  return pathname.replace(/\/$/, "");
}

export default function Mirror() {
  const location = useLocation();
  const navigate = useNavigate();
  const [manifest, setManifest] = useState(null);
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(true);
  const [loaderLeaving, setLoaderLeaving] = useState(false);
  const route = normalize(location.pathname);
  const page = manifest?.find((item) => item.route === route);

  useEffect(() => {
    fetch(withBase("mirror/manifest.json"))
      .then((res) => {
        if (!res.ok) throw new Error(`manifest ${res.status}`);
        return res.json();
      })
      .then(setManifest)
      .catch(() => setManifest([]));
  }, []);

  useEffect(() => {
    if (!manifest) return;
    const current = manifest.find((item) => item.route === route) || manifest[0];
    if (!current) return;
    let cancelled = false;
    setLoading(true);
    setLoaderLeaving(false);
    setHtml("");
    document.body.className = current.bodyClass || "";
    document.title = current.title || "Oglo Nuts®";

    const links = current.styles.map((style) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = style.href;
      link.media = style.media || "all";
      link.dataset.mirrorStyle = "1";
      document.head.appendChild(link);
      return link;
    });

    fetch(withBase(current.file))
      .then((res) => res.text())
      .then((text) => {
        if (!cancelled) setHtml(text);
      });

    return () => {
      cancelled = true;
      links.forEach((link) => link.remove());
    };
  }, [manifest, route]);

  useEffect(() => {
    const root = document.getElementById("mirror-root");
    if (!root || !html) return;
    repairVideos(root);
    normalizeB2bMenus(root);
    normalizeTypography(root);
    normalizeButtons(root);
    normalizeCtaGaps(root);
    const timers = mountSlideshows(root);
    const scripts = [...root.querySelectorAll("script")];
    let stopped = false;
    let unmountCms = () => {};
    let unmountPls = () => {};
    let unmountLang = () => {};
    let unmountOdc = () => {};
    let hideLoaderTimer = 0;
    const gapRetry = setTimeout(() => {
      if (!stopped) {
        normalizeButtons(root);
        normalizeCtaGaps(root);
      }
    }, 450);

    function revealPage() {
      if (stopped) return;
      setLoaderLeaving(true);
      hideLoaderTimer = window.setTimeout(() => {
        if (!stopped) setLoading(false);
      }, 280);
    }

    async function run() {
      for (const old of scripts) {
        if (stopped) return;
        const src = old.getAttribute("src") || "";
        if (SKIP_SRC.test(src) || old.type === "speculationrules") {
          old.remove();
          continue;
        }
        await new Promise((resolve) => {
          const script = document.createElement("script");
          for (const attr of old.attributes) {
            if (attr.name !== "src") script.setAttribute(attr.name, attr.value);
          }
          if (src) {
            script.src = src;
            script.onload = resolve;
            script.onerror = resolve;
            old.replaceWith(script);
          } else {
            script.textContent = old.textContent;
            old.replaceWith(script);
            resolve();
          }
        });
      }
      document.dispatchEvent(new Event("DOMContentLoaded"));
      if (!stopped) {
        normalizeB2bMenus(root);
        normalizeTypography(root);
        normalizeButtons(root);
        normalizeCtaGaps(root);
        unmountLang = mountLanguageMenus(root, route) || (() => {});
        unmountPls = mountPrivateLabelStepper(root) || (() => {});
        unmountOdc = mountDirectContacts(root) || (() => {});
        unmountCms = await mountInlineEditor(root);
        requestAnimationFrame(revealPage);
      }
    }

    run();
    return () => {
      stopped = true;
      clearTimeout(gapRetry);
      clearTimeout(hideLoaderTimer);
      timers.forEach((timer) => clearInterval(timer));
      unmountLang();
      unmountPls();
      unmountOdc();
      unmountCms();
    };
  }, [html, route]);

  function onClick(event) {
    const tab = event.target.closest?.(".elementor-tab-title");
    const accordion = tab?.closest(".elementor-accordion, .elementor-toggle");
    if (tab && accordion) {
      event.preventDefault();
      const content = document.getElementById(tab.getAttribute("aria-controls") || "");
      const wasOpen = tab.classList.contains("elementor-active");
      accordion.querySelectorAll(".elementor-tab-title, .elementor-tab-content").forEach((item) => {
        item.classList.remove("elementor-active");
        if (item.classList.contains("elementor-tab-title")) item.setAttribute("aria-expanded", "false");
      });
      if (!wasOpen && content) {
        tab.classList.add("elementor-active");
        content.classList.add("elementor-active");
        tab.setAttribute("aria-expanded", "true");
      }
      return;
    }

    const anchor = event.target.closest?.("a");
    if (!anchor || anchor.target === "_blank" || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const href = anchor.getAttribute("href");
    if (!href || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("#")) return;
    let url;
    try {
      url = new URL(anchor.href, window.location.origin);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    const next = normalize(url.pathname);
    if (!manifest?.some((item) => item.route === next)) return;
    event.preventDefault();
    navigate(next + url.search + url.hash);
  }

  if (!page && manifest) {
    return (
      <main className="mirror-missing">
        <p>Cette page n’est pas dans la copie locale.</p>
      </main>
    );
  }

  if (!manifest) {
    return (
      <div className="oglo-loader" aria-busy="true" role="status">
        <div className="oglo-loader__mark">
          Oglo<span>Nuts</span>®
        </div>
        <div className="oglo-loader__bar" aria-hidden="true" />
      </div>
    );
  }

  return (
    <>
      {loading && (
        <div
          className={`oglo-loader${loaderLeaving ? " is-leaving" : ""}`}
          aria-busy="true"
          aria-live="polite"
          role="status"
        >
          <div className="oglo-loader__mark">
            Oglo<span>Nuts</span>®
          </div>
          <div className="oglo-loader__bar" aria-hidden="true" />
        </div>
      )}
      <div id="mirror-root" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
