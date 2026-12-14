import { appPathname } from "./basePath.js";

const COPY = {
  en: {
    eyebrow: "Contact OgloNuts",
    titleLead: "Let’s talk",
    titleAccent: "snacks.",
    heading: "Contact the right team",
    follow: "Follow OgloNuts",
    whatsappLabel: "WhatsApp",
    whatsappCta: "Chat on WhatsApp",
    rows: [
      {
        key: "company",
        title: "Company & Products",
        desc: "Company information and product questions.",
        href: "mailto:info@oglonuts.com",
        action: "info@oglonuts.com",
      },
      {
        key: "b2b",
        title: "B2B Services",
        desc: "Private label, bulk roasting and distribution.",
        href: "mailto:contact@oglonuts.com",
        action: "contact@oglonuts.com",
      },
      {
        key: "export",
        title: "Distribution & Export",
        desc: "Export inquiries and international buyers.",
        href: "mailto:export@oglonuts.com",
        action: "export@oglonuts.com",
      },
    ],
    whatsapp: {
      phone: "+212 662 683 033",
      href: "https://wa.me/212662683033",
    },
  },
  fr: {
    eyebrow: "Contactez OgloNuts",
    titleLead: "Parlons",
    titleAccent: "snacks.",
    heading: "Contactez la bonne équipe",
    follow: "Suivez OgloNuts",
    whatsappLabel: "WhatsApp",
    whatsappCta: "Discuter sur WhatsApp",
    rows: [
      {
        key: "company",
        title: "Entreprise & produits",
        desc: "Informations entreprise et questions produits.",
        href: "mailto:info@oglonuts.com",
        action: "info@oglonuts.com",
      },
      {
        key: "b2b",
        title: "Services B2B",
        desc: "Marque de distributeur, torréfaction en vrac et distribution.",
        href: "mailto:contact@oglonuts.com",
        action: "contact@oglonuts.com",
      },
      {
        key: "export",
        title: "Distribution & export",
        desc: "Demandes d’export et acheteurs internationaux.",
        href: "mailto:export@oglonuts.com",
        action: "export@oglonuts.com",
      },
    ],
    whatsapp: {
      phone: "+212 662 683 033",
      href: "https://wa.me/212662683033",
    },
  },
  es: {
    eyebrow: "Contacta OgloNuts",
    titleLead: "Hablemos de",
    titleAccent: "snacks.",
    heading: "Contacta al equipo correcto",
    follow: "Sigue a OgloNuts",
    whatsappLabel: "WhatsApp",
    whatsappCta: "Chatear en WhatsApp",
    rows: [
      {
        key: "company",
        title: "Empresa y productos",
        desc: "Información de la empresa y preguntas de producto.",
        href: "mailto:info@oglonuts.com",
        action: "info@oglonuts.com",
      },
      {
        key: "b2b",
        title: "Servicios B2B",
        desc: "Marca propia, tostado a granel y distribución.",
        href: "mailto:contact@oglonuts.com",
        action: "contact@oglonuts.com",
      },
      {
        key: "export",
        title: "Distribución y exportación",
        desc: "Consultas de exportación y compradores internacionales.",
        href: "mailto:export@oglonuts.com",
        action: "export@oglonuts.com",
      },
    ],
    whatsapp: {
      phone: "+212 662 683 033",
      href: "https://wa.me/212662683033",
    },
  },
  ru: {
    eyebrow: "Связаться с OgloNuts",
    titleLead: "Давайте говорить о",
    titleAccent: "снеках.",
    heading: "Свяжитесь с нужной командой",
    follow: "Подписывайтесь на OgloNuts",
    whatsappLabel: "WhatsApp",
    whatsappCta: "Написать в WhatsApp",
    rows: [
      {
        key: "company",
        title: "Компания и продукция",
        desc: "Информация о компании и вопросы по продуктам.",
        href: "mailto:info@oglonuts.com",
        action: "info@oglonuts.com",
      },
      {
        key: "b2b",
        title: "B2B-услуги",
        desc: "СТМ, обжарка крупными партиями и дистрибуция.",
        href: "mailto:contact@oglonuts.com",
        action: "contact@oglonuts.com",
      },
      {
        key: "export",
        title: "Дистрибуция и экспорт",
        desc: "Экспортные запросы и международные покупатели.",
        href: "mailto:export@oglonuts.com",
        action: "export@oglonuts.com",
      },
    ],
    whatsapp: {
      phone: "+212 662 683 033",
      href: "https://wa.me/212662683033",
    },
  },
};

const SOCIALS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/oglonuts",
    path: "M12 2.2c3.2 0 3.6 0 4.9.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 3.2-1.6 4.8-4.9 4.9-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9C2.4 3.9 3.9 2.3 7.1 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 1.8c-3.1 0-3.5 0-4.7.1-2.2.1-3.2 1.1-3.3 3.3-.1 1.2-.1 1.6-.1 4.7s0 3.5.1 4.7c.1 2.2 1.1 3.2 3.3 3.3 1.2.1 1.6.1 4.7.1s3.5 0 4.7-.1c2.2-.1 3.2-1.1 3.3-3.3.1-1.2.1-1.6.1-4.7s0-3.5-.1-4.7c-.1-2.2-1.1-3.2-3.3-3.3-1.2-.1-1.6-.1-4.7-.1zm0 3.1a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8zm0 8.1a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zm5.1-8.4a1.1 1.1 0 1 1 0-2.3 1.1 1.1 0 0 1 0 2.3z",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/oglonuts/",
    path: "M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v7h3v-7h3l1-3h-4v-2c0-.6.4-1 1-1z",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/oglo-nuts/?originalSubdomain=ma",
    path: "M6.5 9.5H3.7V20h2.8V9.5zM5.1 4C4 4 3.2 4.8 3.2 5.9S4 7.8 5.1 7.8s1.9-.8 1.9-1.9S6.2 4 5.1 4zM20.3 20h-2.8v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V20H10.8V9.5h2.7v1.4h.1c.4-.7 1.3-1.5 2.7-1.5 2.9 0 3.4 1.9 3.4 4.4V20z",
  },
];

const ICONS = {
  company:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" d="M4.5 19.5h15M7 19.5V8.2l5-3.2 5 3.2v11.3M9.5 19.5v-4.2h5v4.2M10 10.5h.01M14 10.5h.01M10 13.5h.01M14 13.5h.01"/></svg>',
  b2b: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" d="M8 10V7.5A2.5 2.5 0 0 1 10.5 5h3A2.5 2.5 0 0 1 16 7.5V10M5.5 10h13A1.5 1.5 0 0 1 20 11.5v6A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5v-6A1.5 1.5 0 0 1 5.5 10Zm6.5 3.2v2.2"/></svg>',
  export:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-18c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9c-2.4-2.5-3.6-5.5-3.6-9s1.2-6.5 3.6-9Zm-8.5 9h17"/></svg>',
  whatsapp:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.55 14.85L2 22l5.3-1.4A9.9 9.9 0 1 0 12.04 2zm0 1.8a8.1 8.1 0 0 1 6.9 12.3l-.3.4.5 1.9-2-.5-.4.2a8.1 8.1 0 0 1-11.5-7.1 8.1 8.1 0 0 1 6.8-7.2zm-3.3 3.3c.2 0 .4 0 .6.5l.8 1.9c.1.2 0 .4-.1.5l-.4.5c-.1.1-.2.3 0 .5.3.5.9 1.3 1.8 2 .9.7 1.8 1.1 2.2 1.2.3.1.5 0 .7-.2l.6-.7c.1-.2.4-.2.6-.1l1.8.8c.2.1.4.2.4.5 0 .8-.5 2.3-2.1 2.3-1.1 0-4.2-.9-6.3-3.4-1.6-1.9-2-3.6-2-4.2 0-.5.6-1.2 1.3-1.2z"/></svg>',
};

const MASCOT =
  "https://oglonuts.com/wp-content/uploads/2026/05/Oglo-Mascot%E2%84%A2.svg";

function detectLang(root) {
  const path = appPathname();
  if (path.startsWith("/fr")) return "fr";
  if (path.startsWith("/es")) return "es";
  if (path.startsWith("/ru")) return "ru";
  const htmlLang = document.documentElement.lang || "";
  if (htmlLang.startsWith("fr")) return "fr";
  if (htmlLang.startsWith("es")) return "es";
  if (htmlLang.startsWith("ru")) return "ru";
  if (root.querySelector(".elementor-element-7808e55")?.textContent?.includes("bon email"))
    return "fr";
  return "en";
}

function buildMarkup(copy) {
  const rows = copy.rows
    .map(
      (row) => `
      <li class="odc-row">
        <span class="odc-row__icon" aria-hidden="true">${ICONS[row.key]}</span>
        <div class="odc-row__copy">
          <strong class="odc-row__title">${row.title}</strong>
          <p class="odc-row__desc">${row.desc}</p>
        </div>
        <a class="odc-row__action" href="${row.href}">${row.action}<span aria-hidden="true">→</span></a>
      </li>`,
    )
    .join("");

  const socials = SOCIALS.map(
    (s) => `
      <a class="odc-social" href="${s.href}" target="_blank" rel="noopener noreferrer" aria-label="${s.label}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${s.path}"/></svg>
      </a>`,
  ).join("");

  return `
    <div class="odc-card">
      <aside class="odc-brand">
        <p class="odc-brand__eyebrow">${copy.eyebrow}</p>
        <h2 class="odc-brand__title">${copy.titleLead}<br><span>${copy.titleAccent}</span></h2>
        <div class="odc-brand__mascot" aria-hidden="true">
          <img src="${MASCOT}" alt="" width="180" height="180" loading="lazy" />
        </div>
      </aside>
      <div class="odc-panel">
        <h3 class="odc-panel__heading">${copy.heading}</h3>
        <ul class="odc-rows">${rows}</ul>
        <div class="odc-whatsapp">
          <div class="odc-whatsapp__info">
            <div class="odc-whatsapp__label">
              <span class="odc-whatsapp__icon" aria-hidden="true">${ICONS.whatsapp}</span>
              <strong>${copy.whatsappLabel}</strong>
            </div>
            <p class="odc-whatsapp__phone">${copy.whatsapp.phone}</p>
          </div>
          <a class="odc-whatsapp__cta" href="${copy.whatsapp.href}" target="_blank" rel="noopener noreferrer">
            ${copy.whatsappCta}<span aria-hidden="true">→</span>
          </a>
        </div>
        <div class="odc-follow">
          <span>${copy.follow}</span>
          <div class="odc-follow__icons">${socials}</div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Replaces the Elementor “Use the right email” block with the PDF Direct Contacts card.
 */
export function mountDirectContacts(root) {
  const host =
    root.querySelector(".elementor-element-3951297") ||
    root.querySelector(".elementor-element-e353f72 .e-con-inner > .e-con");
  if (!host || host.dataset.odcMounted === "1") return () => {};

  const lang = detectLang(root);
  const copy = COPY[lang] || COPY.en;

  [...host.children].forEach((child) => {
    child.setAttribute("data-odc-hidden", "1");
    child.style.setProperty("display", "none", "important");
  });

  const wrap = document.createElement("div");
  wrap.className = "odc-root";
  wrap.innerHTML = buildMarkup(copy);
  host.appendChild(wrap);
  host.dataset.odcMounted = "1";
  host.classList.add("odc-host");

  return () => {
    wrap.remove();
    host.classList.remove("odc-host");
    delete host.dataset.odcMounted;
    host.querySelectorAll("[data-odc-hidden]").forEach((el) => {
      el.removeAttribute("data-odc-hidden");
      el.style.removeProperty("display");
    });
  };
}
