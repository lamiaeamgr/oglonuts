import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { mountInlineEditor } from "./cms/inlineEditor.js";

const SKIP_SRC = /googletagmanager|google-analytics|gtag|google-site-kit|hostinger|googlesitekit|emoji-release|wp-emoji/i;

const LANGUAGES = [
  { id: "en", label: "EN" },
  { id: "fr", label: "FR" },
  { id: "es", label: "ES" },
  { id: "ru", label: "RU" },
];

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

function currentLanguage(route) {
  if (route.startsWith("/fr/") || route === "/fr") return "fr";
  if (route.startsWith("/es/") || route === "/es") return "es";
  if (route.startsWith("/ru/") || route === "/ru") return "ru";
  return "en";
}

function routeForLanguage(route, language) {
  const index = { en: 0, fr: 1, es: 2, ru: 3 }[language];
  const group = PAGE_GROUPS.find((item) => item.includes(route));
  if (group) return group[index];
  return PAGE_GROUPS.find((item) => item[0] === "/news-media")[index];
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
  const route = normalize(location.pathname);
  const page = manifest?.find((item) => item.route === route);

  useEffect(() => {
    fetch("/mirror/manifest.json")
      .then((res) => res.json())
      .then(setManifest)
      .catch(() => setManifest([]));
  }, []);

  useEffect(() => {
    if (!manifest) return;
    const current = manifest.find((item) => item.route === route) || manifest[0];
    if (!current) return;
    let cancelled = false;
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

    fetch(current.file)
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
    const timers = mountSlideshows(root);
    const scripts = [...root.querySelectorAll("script")];
    let stopped = false;
    let unmountCms = () => {};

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
      if (!stopped) unmountCms = await mountInlineEditor(root);
    }

    run();
    return () => {
      stopped = true;
      timers.forEach((timer) => clearInterval(timer));
      unmountCms();
    };
  }, [html]);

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

  const language = currentLanguage(route);
  const cmsMode = new URLSearchParams(location.search).get("cms") === "1";

  return (
    <>
      <div id="mirror-root" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
      {!cmsMode && (
        <nav className="lang-switch" aria-label="Language">
          {LANGUAGES.map((item) => (
            <a
              key={item.id}
              href={routeForLanguage(route, item.id)}
              className={item.id === language ? "is-active" : undefined}
              hrefLang={item.id}
              aria-current={item.id === language ? "true" : undefined}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                navigate(routeForLanguage(route, item.id));
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </>
  );
}
