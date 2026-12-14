import { appPathname, withBase } from "./basePath.js";

const COPY = {
  en: {
    eyebrow: "Oglonuts private label",
    title: "Your Brand Belongs on the Shelf. Let’s Put It There.",
    subtitle: "A real reply within 24 hours.",
    steps: ["Product & flavor", "Packaging & channel", "Contact details"],
    step1Title: "Build your private label brief",
    step2Title: "Choose your packaging and sales channel",
    step3Title: "How can we reach you?",
    productLabel: "Product base",
    flavorLabel: "Flavor direction",
    packagingLabel: "Packaging direction",
    channelLabel: "Target channel",
    continuePack: "Continue to packaging →",
    continueContact: "Continue to contact details →",
    back: "← Back",
    send: "Send my private label request →",
    briefTitle: "Your project brief",
    briefSub: "Updates as you make your selections.",
    product: "Product",
    flavor: "Flavor",
    packaging: "Packaging",
    channel: "Channel",
    toComplete: "To complete",
    edit: "Edit",
    whatsapp: "Prefer to talk first?",
    whatsappLink: "Message us on WhatsApp ↗",
    products: ["Nuts", "Seeds", "Mixed snacks", "Coated & flavored", "Not sure yet"],
    flavors: ["Salted / Classic", "Spicy", "Sweet / Glazed", "Cheese / Savory", "Custom R&D", "To define"],
    packs: ["Small impulse packs", "Family packs", "Retail shelf bags", "Carton / bulk", "To define"],
    channels: ["Modern trade", "Traditional retail", "Export / Distributor", "E-commerce", "Not sure yet"],
  },
  fr: {
    eyebrow: "Marque de distributeur OgloNuts",
    title: "Votre marque a sa place en rayon. Mettons-la là.",
    subtitle: "Une vraie réponse sous 24 heures.",
    steps: ["Produit & saveur", "Emballage & canal", "Coordonnées"],
    step1Title: "Construisez votre brief marque",
    step2Title: "Choisissez emballage et canal de vente",
    step3Title: "Comment vous joindre ?",
    productLabel: "Base produit",
    flavorLabel: "Direction saveur",
    packagingLabel: "Direction emballage",
    channelLabel: "Canal cible",
    continuePack: "Continuer vers l’emballage →",
    continueContact: "Continuer vers les coordonnées →",
    back: "← Retour",
    send: "Envoyer ma demande →",
    briefTitle: "Votre brief projet",
    briefSub: "Se met à jour selon vos choix.",
    product: "Produit",
    flavor: "Saveur",
    packaging: "Emballage",
    channel: "Canal",
    toComplete: "À compléter",
    edit: "Modifier",
    whatsapp: "Préférez parler d’abord ?",
    whatsappLink: "Écrire sur WhatsApp ↗",
    products: ["Nuts", "Seeds", "Mixed snacks", "Coated & flavored", "Not sure yet"],
    flavors: ["Salted / Classic", "Spicy", "Sweet / Glazed", "Cheese / Savory", "Custom R&D", "To define"],
    packs: ["Small impulse packs", "Family packs", "Retail shelf bags", "Carton / bulk", "To define"],
    channels: ["Modern trade", "Traditional retail", "Export / Distributor", "E-commerce", "Not sure yet"],
  },
};

const WHATSAPP = "https://wa.me/212662683033";

const ICONS = {
  Nuts: "https://oglonuts.com/wp-content/uploads/2026/07/ALMOND_result.avif",
  Seeds: "https://oglonuts.com/wp-content/uploads/2026/07/Pipas_result.avif",
  "Mixed snacks": "https://oglonuts.com/wp-content/uploads/2026/07/Dried-Fruit-e1785471188852.avif",
  "Coated & flavored": "/pls/coated-flavored-nuts.jpg?v=2",
  "Not sure yet": "",
  "Salted / Classic": "https://oglonuts.com/wp-content/uploads/2026/07/Flavor__Natural_result.avif",
  Spicy: "https://oglonuts.com/wp-content/uploads/2026/07/Flavor__Spicy_result.avif",
  "Sweet / Glazed": "https://oglonuts.com/wp-content/uploads/2026/07/Flavor__Sweet_result.avif",
  "Cheese / Savory": "https://oglonuts.com/wp-content/uploads/2026/07/Flavor__Cheezy_result.avif",
  "Custom R&D": "/pls/lab-rd.jpg",
  "To define": "",
  "Small impulse packs": "https://oglonuts.com/wp-content/uploads/2026/07/Pack_4_result.avif",
  "Family packs": "https://oglonuts.com/wp-content/uploads/2026/07/Pack_1_result.avif",
  "Retail shelf bags": "https://oglonuts.com/wp-content/uploads/2026/07/Pack_3_result.avif",
  "Carton / bulk": "https://oglonuts.com/wp-content/uploads/2026/11/Seau-blanc-mat-photorealiste.avif",
  "Modern trade": "/pls/supermarket.png",
  "Traditional retail": "/pls/traditional-retail.jpg",
  "Export / Distributor": "/pls/delivery-truck.png",
  "E-commerce": "/pls/ecommerce.png",
};

const QUESTION_MARK = `<span class="pls-choice__q" aria-hidden="true">?</span>`;

function iconSrc(value) {
  const src = ICONS[value];
  return src ? withBase(src) : "";
}

function choiceMedia(value) {
  const src = iconSrc(value);
  if (src) {
    return `<span class="pls-choice__media"><img class="pls-choice__img" src="${src}" alt="" loading="lazy" decoding="async" /></span>`;
  }
  if (value === "Not sure yet" || value === "To define") return QUESTION_MARK;
  return `<span class="pls-choice__q" aria-hidden="true">•</span>`;
}

function briefMedia(value) {
  if (!value) return `<span aria-hidden="true">…</span>`;
  const src = iconSrc(value);
  if (src) return `<img src="${src}" alt="" loading="lazy" decoding="async" />`;
  if (value === "Not sure yet" || value === "To define") return `<span aria-hidden="true">?</span>`;
  return `<span aria-hidden="true">•</span>`;
}

function detectLang(root) {
  const path = appPathname();
  if (path.startsWith("/fr")) return "fr";
  if (path.startsWith("/es")) return "es";
  if (path.startsWith("/ru")) return "ru";
  const htmlLang = document.documentElement.lang || "";  if (htmlLang.startsWith("fr")) return "fr";
  return "en";
}

function formatChoiceLabel(value) {
  const breaks = {
    "Coated & flavored": "Coated &<br>flavored",
    "Mixed snacks": "Mixed<br>snacks",
    "Salted / Classic": "Salted /<br>Classic",
    "Sweet / Glazed": "Sweet /<br>Glazed",
    "Cheese / Savory": "Cheese /<br>Savory",
    "Custom R&D": "Custom<br>R&amp;D",
    "Not sure yet": "Not sure<br>yet",
    "Small impulse packs": "Small impulse<br>packs",
    "Family packs": "Family<br>packs",
    "Retail shelf bags": "Retail shelf<br>bags",
    "Carton / bulk": "Carton /<br>bulk",
    "Modern trade": "Modern<br>trade",
    "Traditional retail": "Traditional<br>retail",
    "Export / Distributor": "Export /<br>Distributor",
    "E-commerce": "E-commerce",
    "To define": "To define",
  };
  return breaks[value] || escapeHtml(value);
}

function choiceButtons(values, group, selected) {
  return values
    .map((value) => {
      const active = value === selected ? " is-selected" : "";
      return `<button type="button" class="pls-choice${active}" data-group="${group}" data-value="${escapeAttr(value)}"><span class="pls-choice__check" aria-hidden="true"></span>${choiceMedia(value)}<span class="pls-choice__label">${formatChoiceLabel(value)}</span></button>`;
    })
    .join("");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function mapProductToSelect(value) {
  const map = {
    Nuts: "Nuts",
    Seeds: "Seeds",
    "Mixed snacks": "Mixed Snacks",
    "Coated & flavored": "Coated & Flavored",
    "Not sure yet": "Not Sure Yet",
  };
  return map[value] || value;
}

/**
 * Merge the duplicate Private Label shelf sections into one PDF-style 3-step flow.
 */
export function mountPrivateLabelStepper(root) {
  const first = root.querySelector("#private-label-form, [data-id='739a19d3']");
  const imageBand = root.querySelector("[data-id='7704242']");
  const second = root.querySelector("[data-id='c2fc875']");
  if (!second) return () => {};

  if (second.dataset.plsMounted === "1") return () => {};
  second.dataset.plsMounted = "1";

  if (first) {
    first.hidden = true;
    first.setAttribute("aria-hidden", "true");
    first.classList.add("pls-section-hidden");
  }

  if (imageBand && second.parentNode) {
    second.parentNode.insertBefore(imageBand, second);
    imageBand.classList.add("pls-hero-band");
  }

  second.classList.add("pls-section");
  const widen = second.querySelector("[data-id='3f10f12']");
  if (widen) {
    widen.style.width = "100%";
    widen.style.maxWidth = "100%";
  }
  const copyCol = second.querySelector("[data-id='65d80c4']");
  if (copyCol) {
    copyCol.style.width = "100%";
    copyCol.style.maxWidth = "100%";
  }

  const langKey = detectLang(root);
  const t = COPY[langKey] || COPY.en;

  const formEl = second.querySelector("form.elementor-form");
  const formWrap = formEl?.closest(".elementor-widget-form") || formEl?.parentElement;
  const tipsCol = second.querySelector("[data-id='4dac693']");
  const formCol = second.querySelector("[data-id='bb11846']");
  if (tipsCol) {
    tipsCol.hidden = true;
    tipsCol.classList.add("pls-section-hidden");
  }
  if (formCol) formCol.classList.add("pls-section-hidden");

  const eyebrow = second.querySelector("[data-id='71b52f4'] .elementor-heading-title");
  const title = second.querySelector("[data-id='2d6a637'] .elementor-heading-title");
  const lead = second.querySelector("[data-id='70ba138'] p");
  if (eyebrow) {
    eyebrow.textContent = t.eyebrow;
    eyebrow.closest(".elementor-element")?.classList.add("pls-eyebrow");
  }
  if (title) {
    title.innerHTML = t.title.replace(". ", ".<br>");
    title.closest(".elementor-element")?.classList.add("pls-hero-title");
  }
  if (lead) {
    lead.textContent = t.subtitle;
    lead.closest(".elementor-element")?.classList.add("pls-hero-lead");
  }
  second.querySelector("[data-id='65d80c4']")?.classList.add("pls-hero-copy");

  const hostParent =
    second.querySelector("[data-id='3f10f12'] .e-con-inner") ||
    second.querySelector("[data-id='3f10f12']") ||
    second.querySelector(".e-con-inner");
  if (!hostParent) return () => {};

  [...hostParent.children].forEach((child) => {
    if (child.classList?.contains("pls-root")) return;
    if (formWrap && (child === formWrap || child.contains(formWrap))) {
      child.hidden = true;
      child.classList.add("pls-section-hidden");
      return;
    }
    if (child.matches?.(".elementor-widget-heading, .elementor-widget-text-editor, .elementor-widget-button")) {
      child.hidden = true;
      child.classList.add("pls-section-hidden");
    }
  });

  const state = {
    step: 1,
    product: t.products[0],
    flavor: t.flavors[1] || t.flavors[0],
    packaging: "",
    channel: "",
  };

  const host = document.createElement("div");
  host.className = "pls-root";
  host.innerHTML = `
    <div class="pls-card">
      <nav class="pls-steps" aria-label="Private label steps">
        ${t.steps
          .map(
            (label, index) => `
          <button type="button" class="pls-step" data-step="${index + 1}" title="${escapeAttr(label)}">
            <span class="pls-step__num">${index + 1}</span>
            <span class="pls-step__label">${escapeHtml(label)}</span>
          </button>`,
          )
          .join("")}
      </nav>
      <div class="pls-layout">
        <div class="pls-main">
          <div class="pls-panel" data-panel="1">
            <h3 class="pls-panel__title">${escapeHtml(t.step1Title)}</h3>
            <div class="pls-group">
              <span class="pls-label">${escapeHtml(t.productLabel)} *</span>
              <div class="pls-grid">${choiceButtons(t.products, "product", state.product)}</div>
            </div>
            <div class="pls-group">
              <span class="pls-label">${escapeHtml(t.flavorLabel)}</span>
              <div class="pls-grid">${choiceButtons(t.flavors, "flavor", state.flavor)}</div>
            </div>
            <div class="pls-nav">
              <button type="button" class="pls-btn pls-btn--primary" data-action="next">${escapeHtml(t.continuePack)}</button>
            </div>
          </div>
          <div class="pls-panel" data-panel="2" hidden>
            <h3 class="pls-panel__title">${escapeHtml(t.step2Title)}</h3>
            <div class="pls-group">
              <span class="pls-label">${escapeHtml(t.packagingLabel)}</span>
              <div class="pls-grid">${choiceButtons(t.packs, "packaging", state.packaging)}</div>
            </div>
            <div class="pls-group">
              <span class="pls-label">${escapeHtml(t.channelLabel)}</span>
              <div class="pls-grid">${choiceButtons(t.channels, "channel", state.channel)}</div>
            </div>
            <div class="pls-nav">
              <button type="button" class="pls-btn pls-btn--back" data-action="back">${escapeHtml(t.back)}</button>
              <button type="button" class="pls-btn pls-btn--primary" data-action="next">${escapeHtml(t.continueContact)}</button>
            </div>
          </div>
          <div class="pls-panel" data-panel="3" hidden>
            <h3 class="pls-panel__title">${escapeHtml(t.step3Title)}</h3>
            <div class="pls-form-slot"></div>
            <div class="pls-nav">
              <button type="button" class="pls-btn pls-btn--back" data-action="back">${escapeHtml(t.back)}</button>
              <button type="button" class="pls-btn pls-btn--primary" data-action="submit">${escapeHtml(t.send)}</button>
            </div>
          </div>
        </div>
        <aside class="pls-brief" aria-live="polite">
          <div class="pls-brief__accent"></div>
          <h3 class="pls-brief__title">${escapeHtml(t.briefTitle)}</h3>
          <p class="pls-brief__sub">${escapeHtml(t.briefSub)}</p>
          <ul class="pls-brief__list">
            <li data-brief="product"><div class="pls-brief__media"></div><span>${escapeHtml(t.product)}</span><strong></strong><button type="button" data-edit="1">${escapeHtml(t.edit)}</button></li>
            <li data-brief="flavor"><div class="pls-brief__media"></div><span>${escapeHtml(t.flavor)}</span><strong></strong><button type="button" data-edit="1">${escapeHtml(t.edit)}</button></li>
            <li data-brief="packaging"><div class="pls-brief__media"></div><span>${escapeHtml(t.packaging)}</span><strong></strong><button type="button" data-edit="2">${escapeHtml(t.edit)}</button></li>
            <li data-brief="channel"><div class="pls-brief__media"></div><span>${escapeHtml(t.channel)}</span><strong></strong><button type="button" data-edit="2">${escapeHtml(t.edit)}</button></li>
          </ul>
          <p class="pls-brief__wa">${escapeHtml(t.whatsapp)} <a href="${WHATSAPP}" target="_blank" rel="noreferrer">${escapeHtml(t.whatsappLink)}</a></p>
        </aside>
      </div>
    </div>
  `;

  hostParent.appendChild(host);

  const formSlot = host.querySelector(".pls-form-slot");
  if (formWrap && formSlot) {
    formWrap.hidden = false;
    formWrap.classList.add("pls-form-wrap");
    formSlot.appendChild(formWrap);
    const submitBtn = formWrap.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.closest(".e-form__buttons, .elementor-field-type-submit")?.classList.add("pls-native-submit-hidden");
    // Hide internal brief fields from view but keep them for submit
    formWrap.querySelectorAll(
      ".elementor-field-group-product_base, .elementor-field-group-flavor_direction, .elementor-field-group-target_channel, .elementor-field-group-packaging_direction, .elementor-field-group-field_6c43296, .elementor-field-group-field_841059a, .elementor-field-group-product",
    ).forEach((el) => el.classList.add("pls-hidden-field"));
    const msgLabel = formWrap.querySelector(".elementor-field-group-message .elementor-field-label");
    if (msgLabel) msgLabel.textContent = langKey === "fr" ? "Notes projet (optionnel)" : "Project notes (optional)";
    const msgField = formWrap.querySelector("#form-field-message, textarea[name='form_fields[message]']");
    if (msgField) {
      msgField.value = "";
      msgField.placeholder =
        langKey === "fr"
          ? "Écrivez librement : délais, volume, questions, précisions…"
          : "Write freely: timeline, volume, questions, anything else…";
    }
  }

  function syncBrief() {
    const set = (key, value) => {
      const row = host.querySelector(`[data-brief="${key}"]`);
      if (!row) return;
      const strong = row.querySelector("strong");
      const edit = row.querySelector("button");
      const media = row.querySelector(".pls-brief__media");
      const done = Boolean(value);
      strong.textContent = value || t.toComplete;
      if (media) media.innerHTML = briefMedia(value);
      row.classList.toggle("is-empty", !done);
      if (edit) edit.hidden = !done || state.step < 3;
    };
    set("product", state.product);
    set("flavor", state.flavor);
    set("packaging", state.packaging);
    set("channel", state.channel);

    // Brief choices are submitted as separate Elementor fields — never stuffed into the notes.
    const productSelect = formWrap?.querySelector("#form-field-product, select[name='form_fields[product]']");
    const pb = formWrap?.querySelector("#form-field-product_base, [name='form_fields[product_base]']");
    const fd = formWrap?.querySelector("#form-field-flavor_direction, [name='form_fields[flavor_direction]']");
    const tc = formWrap?.querySelector("#form-field-target_channel, [name='form_fields[target_channel]']");
    const pd = formWrap?.querySelector("#form-field-packaging_direction, [name='form_fields[packaging_direction]']");
    if (productSelect) {
      productSelect.value = mapProductToSelect(state.product);
      productSelect.dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (pb) pb.value = state.product;
    if (fd) fd.value = state.flavor;
    if (tc) tc.value = state.channel;
    if (pd) pd.value = state.packaging;
  }

  function renderStep() {
    host.querySelectorAll(".pls-panel").forEach((panel) => {
      panel.hidden = Number(panel.dataset.panel) !== state.step;
    });
    host.querySelectorAll(".pls-step").forEach((stepBtn) => {
      const n = Number(stepBtn.dataset.step);
      stepBtn.classList.toggle("is-active", n === state.step);
      stepBtn.classList.toggle("is-done", n < state.step);
      const num = stepBtn.querySelector(".pls-step__num");
      if (num) num.textContent = n < state.step ? "✓" : String(n);
    });
    syncBrief();
  }

  host.addEventListener("click", (event) => {
    const choice = event.target.closest(".pls-choice");
    if (choice) {
      const group = choice.dataset.group;
      const value = choice.dataset.value;
      state[group] = value;
      choice.parentElement.querySelectorAll(".pls-choice").forEach((btn) => btn.classList.remove("is-selected"));
      choice.classList.add("is-selected");
      syncBrief();
      return;
    }

    const edit = event.target.closest("[data-edit]");
    if (edit) {
      state.step = Number(edit.dataset.edit);
      renderStep();
      return;
    }

    const stepNav = event.target.closest(".pls-step");
    if (stepNav) {
      const target = Number(stepNav.dataset.step);
      if (target <= state.step || (target === 2 && state.product) || (target === 3 && state.packaging && state.channel)) {
        state.step = target;
        renderStep();
      }
      return;
    }

    const action = event.target.closest("[data-action]")?.dataset.action;
    if (!action) return;
    if (action === "back") {
      state.step = Math.max(1, state.step - 1);
      renderStep();
      return;
    }
    if (action === "next") {
      if (state.step === 1) {
        state.step = 2;
      } else if (state.step === 2) {
        if (!state.packaging) state.packaging = t.packs[2];
        if (!state.channel) state.channel = t.channels[0];
        host.querySelectorAll('.pls-choice[data-group="packaging"]').forEach((btn) => {
          btn.classList.toggle("is-selected", btn.dataset.value === state.packaging);
        });
        host.querySelectorAll('.pls-choice[data-group="channel"]').forEach((btn) => {
          btn.classList.toggle("is-selected", btn.dataset.value === state.channel);
        });
        state.step = 3;
      }
      renderStep();
      return;
    }
    if (action === "submit") {
      syncBrief();
      const native = formWrap?.querySelector('button[type="submit"]');
      if (native) native.click();
      else formEl?.requestSubmit?.();
    }
  });

  renderStep();

  return () => {
    host.remove();
    delete second.dataset.plsMounted;
  };
}
