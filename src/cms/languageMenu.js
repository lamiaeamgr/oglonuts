const LANGUAGES = [
  { id: "en", label: "EN", name: "English" },
  { id: "fr", label: "FR", name: "Français" },
  { id: "es", label: "ES", name: "Español" },
  { id: "ru", label: "RU", name: "Русский" },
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

const CARET =
  '<span class="sub-arrow"><svg aria-hidden="true" class="e-font-icon-svg e-fas-caret-down" viewBox="0 0 320 512" xmlns="http://www.w3.org/2000/svg"><path d="M31.3 192h257.3c17.8 0 26.7 21.5 14.1 34.1L174.1 354.8c-7.8 7.8-20.5 7.8-28.3 0L17.2 226.1C4.6 213.5 13.5 192 31.3 192z"></path></svg></span>';

export function currentLanguage(route) {
  if (route.startsWith("/fr/") || route === "/fr") return "fr";
  if (route.startsWith("/es/") || route === "/es") return "es";
  if (route.startsWith("/ru/") || route === "/ru") return "ru";
  return "en";
}

export function routeForLanguage(route, language) {
  const index = { en: 0, fr: 1, es: 2, ru: 3 }[language];
  const group = PAGE_GROUPS.find((item) => item.includes(route));
  if (group) return group[index];
  return PAGE_GROUPS.find((item) => item[0] === "/news-media")[index];
}

function buildLangItem(route) {
  const language = currentLanguage(route);
  const current = LANGUAGES.find((item) => item.id === language) || LANGUAGES[0];

  const li = document.createElement("li");
  li.className = "menu-item menu-item-has-children oglo-lang-item";

  const trigger = document.createElement("a");
  trigger.href = "#";
  trigger.className = "elementor-item oglo-lang-trigger";
  trigger.setAttribute("aria-haspopup", "true");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-label", "Language");
  trigger.innerHTML = `${current.label}${CARET}`;

  const sub = document.createElement("ul");
  sub.className = "sub-menu elementor-nav-menu--dropdown oglo-lang-sub";

  for (const item of LANGUAGES) {
    const child = document.createElement("li");
    child.className =
      "menu-item" + (item.id === language ? " current-menu-item" : "");
    const link = document.createElement("a");
    link.href = routeForLanguage(route, item.id);
    link.className =
      "elementor-sub-item" + (item.id === language ? " is-active" : "");
    link.setAttribute("hreflang", item.id);
    if (item.id === language) link.setAttribute("aria-current", "true");
    link.innerHTML = `<span class="oglo-lang-code">${item.label}</span><span class="oglo-lang-name">${item.name}</span>`;
    child.appendChild(link);
    sub.appendChild(child);
  }

  li.appendChild(trigger);
  li.appendChild(sub);
  return li;
}

function isPrimaryNavMenu(menu) {
  if (!(menu instanceof HTMLUListElement)) return false;
  if (!menu.classList.contains("elementor-nav-menu")) return false;
  if (menu.classList.contains("sub-menu")) return false;
  if (menu.closest("li.menu-item")) return false;
  return Boolean(menu.querySelector(":scope > li.menu-item > a.elementor-item"));
}

function selectTargetMenus(root) {
  const all = [...root.querySelectorAll("ul.elementor-nav-menu")].filter(
    isPrimaryNavMenu,
  );

  const targets = [];

  // Off-canvas / mobile: one language item per vertical main menu
  for (const menu of all) {
    if (!menu.closest(".e-off-canvas")) continue;
    if (menu.closest("nav.elementor-nav-menu--dropdown")) continue;
    targets.push(menu);
  }

  // Desktop: only the last horizontal main menu (handles split left/right navs)
  const desktopMains = all.filter(
    (menu) =>
      !menu.closest(".e-off-canvas") &&
      menu.closest(".elementor-nav-menu--layout-horizontal") &&
      menu.closest(".elementor-nav-menu--main"),
  );
  if (desktopMains.length) {
    const last = desktopMains[desktopMains.length - 1];
    targets.push(last);
    const widget = last.closest(".elementor-widget-nav-menu");
    const drop = widget?.querySelector(
      "nav.elementor-nav-menu--dropdown > ul.elementor-nav-menu",
    );
    if (drop) targets.push(drop);
  }

  return [...new Set(targets)];
}

/**
 * Injects a language dropdown into the active Elementor nav
 * (desktop horizontal + off-canvas / burger menus).
 */
export function mountLanguageMenus(root, route) {
  if (!root) return () => {};

  root.querySelectorAll("li.oglo-lang-item").forEach((el) => el.remove());

  for (const menu of selectTargetMenus(root)) {
    menu.appendChild(buildLangItem(route));
  }

  function onDocClick(event) {
    const trigger = event.target.closest?.(".oglo-lang-trigger");
    const item = trigger?.closest(".oglo-lang-item");

    if (trigger && item && root.contains(item)) {
      event.preventDefault();
      event.stopPropagation();
      const open = !item.classList.contains("is-open");
      root.querySelectorAll(".oglo-lang-item.is-open").forEach((el) => {
        el.classList.remove("is-open");
        el.querySelector(".oglo-lang-trigger")?.setAttribute("aria-expanded", "false");
      });
      if (open) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
      return;
    }

    if (!event.target.closest?.(".oglo-lang-item")) {
      root.querySelectorAll(".oglo-lang-item.is-open").forEach((el) => {
        el.classList.remove("is-open");
        el.querySelector(".oglo-lang-trigger")?.setAttribute("aria-expanded", "false");
      });
    }
  }

  document.addEventListener("click", onDocClick, true);

  return () => {
    document.removeEventListener("click", onDocClick, true);
    root.querySelectorAll("li.oglo-lang-item").forEach((el) => el.remove());
  };
}

export { LANGUAGES, PAGE_GROUPS };
