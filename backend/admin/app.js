import { ADMIN_LOCALES, t as tr } from "./i18n.js";

const LOCALES = ["en", "fr", "es", "ru"];

const state = {
  token: localStorage.getItem("oglonuts_token") || "",
  admin: null,
  uiLang: localStorage.getItem("oglonuts_admin_lang") || "en",
  theme: localStorage.getItem("oglonuts_admin_theme") || "light",
  view: "dashboard",
  settingsTab: "general",
  pages: [],
  posts: [],
  faqs: [],
  brands: [],
  users: [],
  userMeta: { permissions: [], roles: [] },
  editingUser: null,
  settings: {},
  dashboard: null,
  performance: null,
  report: null,
  profile: null,
  currentPage: null,
  sections: [],
  translations: [],
  translationFocusId: null,
  selectedSectionId: null,
  editingPost: null,
  editingFaq: null,
  editingBrand: null,
  entityLogs: [],
  recentLogs: [],
  recentLogsAvailable: false,
  filters: {
    pages: { q: "", locale: "" },
    posts: { q: "", locale: "" },
    faqs: { q: "", locale: "" },
    brands: { q: "" },
    dashboard: { q: "", locale: "" },
  },
  error: "",
  notice: "",
  ckEditor: null,
};

function can(permission) {
  const admin = state.admin;
  if (!admin) return false;
  const role = admin.role || "admin";
  if (role === "admin") return true;
  const perms = Array.isArray(admin.permissions) ? admin.permissions : [];
  if (!perms.length && role === "admin") return true;
  return perms.includes(permission);
}

function t(key) {
  return tr(state.uiLang, key);
}

function setUiLang(lang) {
  state.uiLang = ADMIN_LOCALES.includes(lang) ? lang : "en";
  localStorage.setItem("oglonuts_admin_lang", state.uiLang);
  document.documentElement.lang = state.uiLang;
  render();
  if (state.token) loadViewData();
}

function applyTheme(theme) {
  state.theme = theme === "dark" ? "dark" : "light";
  localStorage.setItem("oglonuts_admin_theme", state.theme);
  document.documentElement.dataset.theme = state.theme;
}

function toggleTheme() {
  applyTheme(state.theme === "dark" ? "light" : "dark");
  render();
}

const OGLO_LOGO = "https://oglonuts.com/wp-content/uploads/2026/05/MAIN-logo.svg";

function backBtn(target, label, attrs = {}) {
  const attrPairs = Object.entries(attrs)
    .map(([key, value]) => `${key}="${escapeHtml(String(value))}"`)
    .join(" ");
  const navAttr = attrs["data-blocks"] || attrs["data-visual"] ? "" : `data-nav="${escapeHtml(target)}"`;
  return `
    <button type="button" class="back-btn" ${navAttr} ${attrPairs}>
      <span class="back-chevron" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M15 18l-6-6 6-6"/></svg>
      </span>
      <span>${escapeHtml(label || t("back"))}</span>
    </button>
  `;
}

const app = document.getElementById("app");

function navItems() {
  return [
    { id: "dashboard", label: t("dashboard"), icon: "grid" },
    { id: "pages", label: t("pages"), icon: "file" },
    { id: "posts", label: t("posts"), icon: "pen" },
    { id: "faqs", label: t("faqs"), icon: "help" },
    { id: "brands", label: t("brands"), icon: "tag" },
    { id: "reports", label: t("reports"), icon: "chart" },
    { id: "settings", label: t("settings"), icon: "gear" },
    { id: "profile", label: t("profile"), icon: "user" },
  ];
}

function iconSvg(name) {
  const icons = {
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
    file: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>`,
    pen: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>`,
    help: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1.5 1-1.5 2.2"/><circle cx="12" cy="17" r=".8" fill="currentColor"/></svg>`,
    tag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor"/></svg>`,
    chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 17V10"/><path d="M13 17V7"/><path d="M18 17v-4"/></svg>`,
    gear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>`,
    user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>`,
    logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 14.5A8.5 8.5 0 0 1 9.5 3 7 7 0 1 0 21 14.5z"/></svg>`,
  };
  return icons[name] || icons.grid;
}

function parseHash() {
  const raw = (location.hash || "#/dashboard").replace(/^#\/?/, "");
  const parts = raw.split("/").filter(Boolean);
  const view = parts[0] || "dashboard";
  const detailViews = { posts: "post", faqs: "faq", brands: "brand" };
  if (detailViews[view] && parts[1]) {
    const entity = detailViews[view];
    return {
      view: parts[1] === "new" ? `${entity}-new` : `${entity}-edit`,
      settingsTab: "general",
      entityId: parts[1] === "new" ? null : parts[1],
      pageId: null,
      sectionId: null,
    };
  }
  if (view === "settings") {
    return { view: "settings", settingsTab: parts[1] || "general", pageId: null, sectionId: null };
  }
  if (view === "pages" && parts[1] === "visual" && parts[2]) {
    return { view: "visual", settingsTab: "general", pageId: parts[2], sectionId: null };
  }
  if (view === "pages" && parts[1] === "blocks" && parts[2] && parts[3] === "edit" && parts[4]) {
    return { view: "block-edit", settingsTab: "general", pageId: parts[2], sectionId: parts[4] };
  }
  if (view === "pages" && parts[1] === "blocks" && parts[2]) {
    return { view: "blocks", settingsTab: "general", pageId: parts[2], sectionId: null };
  }
  if (view === "pages" && parts[1] === "translations" && parts[2]) {
    return { view: "translations", settingsTab: "general", pageId: parts[2], sectionId: null };
  }
  return { view, settingsTab: "general", pageId: null, sectionId: null };
}

function routeForState() {
  if (state.view === "settings") return `#/settings/${state.settingsTab || "general"}`;
  if (state.view === "post-new") return "#/posts/new";
  if (state.view === "post-edit" && state.editingPost?.id) return `#/posts/${state.editingPost.id}`;
  if (state.view === "faq-new") return "#/faqs/new";
  if (state.view === "faq-edit" && state.editingFaq?.id) return `#/faqs/${state.editingFaq.id}`;
  if (state.view === "brand-new") return "#/brands/new";
  if (state.view === "brand-edit" && state.editingBrand?.id) return `#/brands/${state.editingBrand.id}`;
  if (state.view === "visual" && state.currentPage?.id) return `#/pages/visual/${state.currentPage.id}`;
  if (state.view === "blocks" && state.currentPage?.id) return `#/pages/blocks/${state.currentPage.id}`;
  if (state.view === "block-edit" && state.currentPage?.id && state.selectedSectionId) {
    return `#/pages/blocks/${state.currentPage.id}/edit/${state.selectedSectionId}`;
  }
  if (state.view === "translations" && state.currentPage?.id) {
    return `#/pages/translations/${state.currentPage.id}`;
  }
  return `#/${state.view || "dashboard"}`;
}

function syncHash({ replace = false } = {}) {
  const next = routeForState();
  if (replace) history.replaceState(null, "", next);
  else if (location.hash !== next) history.pushState(null, "", next);
}

let applyingHash = false;

async function applyRoute(route, { skipHash = false } = {}) {
  applyingHash = true;
  state.error = "";
  state.notice = "";
  if (state.ckEditor) {
    await state.ckEditor.destroy().catch(() => {});
    state.ckEditor = null;
  }
  state.view = route.view;
  if (route.settingsTab) state.settingsTab = route.settingsTab;
  if (!["post-edit", "post-new"].includes(route.view)) state.editingPost = null;
  if (!["faq-edit", "faq-new"].includes(route.view)) state.editingFaq = null;
  if (!["brand-edit", "brand-new"].includes(route.view)) state.editingBrand = null;
  state.entityLogs = [];

  try {
    if (route.pageId && ["visual", "blocks", "block-edit", "translations"].includes(route.view)) {
      const data = await api(`/api/admin/pages/${route.pageId}`);
      state.currentPage = data.page;
      state.sections = data.sections || [];
      state.translations = data.translations || [];
      state.selectedSectionId = route.sectionId || data.sections?.[0]?.id || null;
    }
    if (route.view === "post-edit") {
      state.editingPost = (await api(`/api/admin/posts/${route.entityId}`)).post;
    } else if (route.view === "post-new") {
      state.editingPost = null;
    }
    if (route.view === "faq-edit") {
      const faqs = (await api("/api/admin/faqs")).faqs || [];
      state.editingFaq = faqs.find((faq) => faq.id === route.entityId);
      if (!state.editingFaq) throw new Error("FAQ not found");
    } else if (route.view === "faq-new") {
      state.editingFaq = null;
    }
    if (route.view === "brand-edit") {
      const brands = (await api("/api/admin/brands")).brands || [];
      state.editingBrand = brands.find((brand) => brand.id === route.entityId);
      if (!state.editingBrand) throw new Error("Brand not found");
    } else if (route.view === "brand-new") {
      state.editingBrand = null;
    }
    if (!skipHash) syncHash({ replace: true });
    render();
    await loadViewData();
    if (route.view === "block-edit") await mountCkEditor();
  } catch (err) {
    state.error = err.message;
    state.view = route.view.startsWith("post-")
      ? "posts"
      : route.view.startsWith("faq-")
        ? "faqs"
        : route.view.startsWith("brand-")
          ? "brands"
          : "pages";
    syncHash({ replace: true });
    render();
  } finally {
    applyingHash = false;
  }
}

async function api(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const res = await fetch(`${window.OGLO_CONFIG.apiBase}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

function formDataFrom(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function queryString(filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.locale) params.set("locale", filters.locale);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

function setView(view, options = {}) {
  if (view === "settings" && options.settingsTab) state.settingsTab = options.settingsTab;
  const route = {
    view,
    settingsTab: state.settingsTab,
    pageId: options.pageId || null,
    sectionId: options.sectionId || null,
    entityId: options.entityId || null,
  };
  if (["visual", "blocks", "block-edit", "translations"].includes(view) && options.pageId) {
    applyRoute(route);
    return;
  }
  if (["post-edit", "post-new", "faq-edit", "faq-new", "brand-edit", "brand-new"].includes(view)) {
    applyRoute(route);
    return;
  }
  state.view = view;
  state.error = "";
  state.notice = "";
  if (state.ckEditor) {
    state.ckEditor.destroy().catch(() => {});
    state.ckEditor = null;
  }
  syncHash();
  render();
  loadViewData();
}

async function loadViewData() {
  if (!state.token) return;
  try {
    if (state.view === "dashboard") {
      state.dashboard = (await api("/api/admin/dashboard")).dashboard;
    }
    if (state.view === "pages") {
      state.pages = (await api(`/api/admin/pages${queryString(state.filters.pages)}`)).pages;
    }
    if (state.view === "posts") {
      state.posts = (await api(`/api/admin/posts${queryString(state.filters.posts)}`)).posts;
    }
    if (state.view === "faqs") {
      state.faqs = (await api(`/api/admin/faqs${queryString(state.filters.faqs)}`)).faqs;
    }
    if (state.view === "brands") {
      state.brands = (await api(`/api/admin/brands${queryString(state.filters.brands)}`)).brands;
    }
    if (["post-edit", "post-new"].includes(state.view)) {
      state.posts = (await api("/api/admin/posts")).posts || [];
      if (state.editingPost?.id) await loadEntityLogs("post", state.editingPost.id);
    }
    if (["faq-edit", "faq-new"].includes(state.view)) {
      const [pages, faqs] = await Promise.all([api("/api/admin/pages"), api("/api/admin/faqs")]);
      state.pages = pages.pages || [];
      state.faqs = faqs.faqs || [];
      if (state.editingFaq?.id) await loadEntityLogs("faq", state.editingFaq.id);
    }
    if (["brand-edit", "brand-new"].includes(state.view)) {
      state.brands = (await api("/api/admin/brands")).brands || [];
      if (state.editingBrand?.id) await loadEntityLogs("brand", state.editingBrand.id);
    }
    if (state.view === "reports") {
      state.report = (await api("/api/admin/reports")).report;
      try {
        state.recentLogs = (await api("/api/admin/logs?limit=10")).logs || [];
        state.recentLogsAvailable = true;
      } catch {
        state.recentLogs = [];
        state.recentLogsAvailable = false;
      }
    }
    if (state.view === "profile") {
      state.profile = (await api("/api/admin/profile")).profile;
    }
    if (state.view === "settings") {
      state.settings = (await api("/api/admin/settings")).settings;
      if (state.settingsTab === "performance") {
        try {
          state.performance = (await api("/api/admin/performance")).performance;
        } catch (err) {
          state.performance = null;
          if (!String(err.message || "").includes("permission")) throw err;
        }
      }
      if (state.settingsTab === "users") {
        try {
          const [users, meta] = await Promise.all([
            api("/api/admin/users"),
            api("/api/admin/users/meta"),
          ]);
          state.users = users.users;
          state.userMeta = meta;
        } catch (err) {
          if (!String(err.message || "").includes("permission")) throw err;
        }
      }
    }
    render();
  } catch (err) {
    state.error = err.message;
    render();
  }
}

async function loadEntityLogs(entityType, entityId) {
  try {
    const params = new URLSearchParams({ entityType, entityId, limit: "50" });
    state.entityLogs = (await api(`/api/admin/logs?${params}`)).logs || [];
  } catch {
    state.entityLogs = [];
  }
}

async function login(email, password) {
  const data = await api("/api/auth/login", {
    method: "POST",
    body: { email, password },
  });
  state.token = data.token;
  state.admin = data.admin;
  localStorage.setItem("oglonuts_token", data.token);
  await applyRoute({ view: "dashboard", settingsTab: "general" });
}

function logout() {
  state.token = "";
  state.admin = null;
  localStorage.removeItem("oglonuts_token");
  history.replaceState(null, "", "#/login");
  render();
}

async function openVisualEditor(pageId) {
  await applyRoute({ view: "visual", pageId, settingsTab: "general" });
}

async function openBlocksEditor(pageId) {
  await applyRoute({ view: "blocks", pageId, settingsTab: "general" });
}

async function openBlockForm(sectionId) {
  await applyRoute({
    view: "block-edit",
    pageId: state.currentPage?.id,
    sectionId,
    settingsTab: "general",
  });
}

function selectedSection() {
  return state.sections.find((s) => s.id === state.selectedSectionId) || null;
}

async function ensureCkEditor() {
  if (window.ClassicEditor) return window.ClassicEditor;
  await new Promise((resolve, reject) => {
    const existing = document.querySelector("script[data-ckeditor]");
    if (existing) {
      existing.addEventListener("load", resolve);
      existing.addEventListener("error", reject);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdn.ckeditor.com/ckeditor5/41.4.2/classic/ckeditor.js";
    script.async = true;
    script.dataset.ckeditor = "1";
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return window.ClassicEditor;
}

async function mountCkEditor() {
  const host = document.getElementById("ck-body");
  if (!host) return;
  try {
    const ClassicEditor = await ensureCkEditor();
    if (state.ckEditor) {
      await state.ckEditor.destroy().catch(() => {});
      state.ckEditor = null;
    }
    state.ckEditor = await ClassicEditor.create(host, {
      toolbar: [
        "heading",
        "|",
        "bold",
        "italic",
        "link",
        "bulletedList",
        "numberedList",
        "|",
        "undo",
        "redo",
      ],
      placeholder: "Rédigez le contenu…",
    });
  } catch (err) {
    console.warn("CKEditor unavailable, falling back to textarea", err);
  }
}

async function saveSection(form) {
  const section = selectedSection();
  if (!section) return;
  const content = { ...(section.content || {}) };
  for (const [key, value] of Object.entries(form)) {
    if (key.startsWith("content.")) content[key.slice(8)] = value;
  }
  if (form.body != null && String(form.body).trim()) content.body = form.body;
  const label = form.label || section.label;
  const data = await api(`/api/admin/sections/${section.id}`, {
    method: "PATCH",
    body: {
      label,
      blockDescription: label,
      isVisible: form.isVisible === "true" || form.isVisible === true,
      content,
    },
  });
  state.sections = state.sections.map((s) => (s.id === section.id ? data.section : s));
  state.notice = "Bloc enregistré.";
  if (state.ckEditor) {
    await state.ckEditor.destroy().catch(() => {});
    state.ckEditor = null;
  }
  await applyRoute({ view: "blocks", pageId: state.currentPage.id });
}

async function savePost(form, id) {
  const translationOf = form.translationOf || null;
  const body = {
    title: form.title,
    slug: form.slug,
    locale: form.locale,
    status: form.status,
    excerpt: form.excerpt,
    body: form.body,
    featuredImage: form.featuredImage,
    seoTitle: form.seoTitle,
    seoDescription: form.seoDescription,
    translationOf,
    isSource: !translationOf,
  };
  const result = id
    ? await api(`/api/admin/posts/${id}`, { method: "PATCH", body })
    : await api("/api/admin/posts", { method: "POST", body });
  state.notice = "Post saved.";
  if (id) {
    state.editingPost = result.post;
    await applyRoute({ view: "post-edit", entityId: result.post.id, settingsTab: "general" });
  } else {
    setView("posts");
  }
}

async function saveFaq(form, id) {
  const body = {
    question: form.question,
    answer: form.answer,
    pageId: form.pageId || null,
    locale: form.locale,
    sortOrder: Number(form.sortOrder || 0),
    isPublished: form.isPublished === "true",
  };
  const result = id
    ? await api(`/api/admin/faqs/${id}`, { method: "PATCH", body })
    : await api("/api/admin/faqs", { method: "POST", body });
  state.notice = "FAQ saved.";
  if (id) {
    state.editingFaq = result.faq;
    await applyRoute({ view: "faq-edit", entityId: result.faq.id, settingsTab: "general" });
  } else {
    setView("faqs");
  }
}

async function saveBrand(form, id) {
  const body = {
    name: form.name,
    slug: form.slug,
    tagline: form.tagline,
    description: form.description,
    logoUrl: form.logoUrl,
    imageUrl: form.imageUrl,
    sortOrder: Number(form.sortOrder || 0),
    isPublished: form.isPublished === "true",
  };
  const result = id
    ? await api(`/api/admin/brands/${id}`, { method: "PATCH", body })
    : await api("/api/admin/brands", { method: "POST", body });
  state.notice = "Brand saved.";
  if (id) {
    state.editingBrand = result.brand;
    await applyRoute({ view: "brand-edit", entityId: result.brand.id, settingsTab: "general" });
  } else {
    setView("brands");
  }
}

async function saveSettings(form) {
  const general = {
    brandName: form.brandName,
    email: form.email,
    exportEmail: form.exportEmail,
    phones: String(form.phones || "")
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean),
    address: form.address,
    catalogueUrl: form.catalogueUrl,
    socials: {
      instagram: form.instagram,
      facebook: form.facebook,
      linkedin: form.linkedin,
      whatsapp: form.whatsapp,
    },
  };
  await api("/api/admin/settings/general", { method: "PUT", body: { value: general } });
  state.notice = "Settings saved.";
  await loadViewData();
}

function mediaUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url) || url.startsWith("data:")) return url;
  return `${window.OGLO_CONFIG.apiBase || ""}${url}`;
}

function avatarUrl(user = state.admin) {
  const url = user?.avatar_url;
  if (url) return mediaUrl(url);
  const seed = encodeURIComponent(user?.email || user?.name || "admin");
  return `https://api.dicebear.com/9.x/initials/svg?seed=${seed}&backgroundColor=ff182a&textColor=ffed00`;
}

function mainTopNavigation() {
  const backMap = {
    visual: ["pages", t("pages")],
    blocks: ["pages", t("pages")],
    "block-edit": ["blocks", t("blocks")],
    translations: ["pages", t("pages")],
    "post-edit": ["posts", t("posts")],
    "post-new": ["posts", t("posts")],
    "faq-edit": ["faqs", t("faqs")],
    "faq-new": ["faqs", t("faqs")],
    "brand-edit": ["brands", t("brands")],
    "brand-new": ["brands", t("brands")],
  };
  const back = backMap[state.view];
  const attrs =
    state.view === "block-edit" && state.currentPage?.id
      ? { "data-blocks": state.currentPage.id }
      : {};
  return `
    <nav class="main-topnav">
      <div>${back ? backBtn(back[0], back[1], attrs) : ""}</div>
      <button type="button" class="theme-chip" data-theme-toggle="1" title="${escapeHtml(state.theme === "dark" ? t("lightMode") : t("darkMode"))}">
        ${iconSvg(state.theme === "dark" ? "sun" : "moon")}
      </button>
    </nav>
  `;
}

function shell(content) {
  const activeView = ["visual", "blocks", "block-edit", "translations"].includes(state.view)
    ? "pages"
    : ["post-edit", "post-new"].includes(state.view)
      ? "posts"
      : ["faq-edit", "faq-new"].includes(state.view)
        ? "faqs"
        : ["brand-edit", "brand-new"].includes(state.view)
          ? "brands"
          : state.view;
  return `
    <div class="layout">
      <aside class="sidebar">
        <div class="brand-wrap">
          <img class="brand-logo" src="${OGLO_LOGO}" alt="Oglo Nuts" />
          <div class="brand-sub">${t("backOffice")}</div>
        </div>
        <div class="sidebar-nav">
          ${navItems()
            .map((item) => {
              const active = activeView === item.id;
              return `
            <button class="nav-btn ${active ? "active" : ""}" data-nav="${item.id}">
              <span class="nav-icon">${iconSvg(item.icon)}</span>
              <span>${item.label}</span>
            </button>`;
            })
            .join("")}
        </div>
        <div class="sidebar-footer">
          <div class="lang-switcher" title="${escapeHtml(t("adminLanguage"))}">
            ${ADMIN_LOCALES.map(
              (lang) => `
              <button type="button" class="lang-btn ${state.uiLang === lang ? "active" : ""}" data-ui-lang="${lang}">${lang.toUpperCase()}</button>`,
            ).join("")}
          </div>
          <button class="nav-btn profile-chip" data-nav="profile">
            <img class="nav-avatar" src="${escapeHtml(avatarUrl(state.admin))}" alt="" />
            <span>
              <strong>${escapeHtml(state.admin?.name || t("profile"))}</strong>
              <small>${escapeHtml(state.admin?.role || "admin")}</small>
            </span>
          </button>
          <button class="nav-btn" data-action="logout">
            <span class="nav-icon">${iconSvg("logout")}</span>
            <span>${t("logout")}</span>
          </button>
        </div>
      </aside>
      <main class="main">
        ${mainTopNavigation()}
        ${state.error ? `<p class="error">${escapeHtml(state.error)}</p>` : ""}
        ${state.notice ? `<p class="notice">${escapeHtml(state.notice)}</p>` : ""}
        ${content}
      </main>
    </div>
  `;
}

function filtersBar(scope, { withLocale = true } = {}) {
  const f = state.filters[scope] || { q: "", locale: "" };
  return `
    <form class="filters" data-filter-scope="${scope}">
      <div class="field grow">
        <label>${t("searchByName")}</label>
        <input name="q" value="${escapeHtml(f.q || "")}" placeholder="${escapeHtml(t("title"))}, slug…" />
      </div>
      ${
        withLocale
          ? `<div class="field field-locale">
        <label>${t("language")}</label>
        <div class="select-wrap">
          <select name="locale">
            <option value="">${t("allLanguages")}</option>
            ${LOCALES.map(
              (l) => `<option value="${l}" ${f.locale === l ? "selected" : ""}>${l.toUpperCase()}</option>`,
            ).join("")}
          </select>
        </div>
      </div>`
          : ""
      }
      <button class="btn" type="submit">${t("search")}</button>
    </form>
  `;
}

function localeBadge(item) {
  if (item.is_source) {
    return `<span class="badge source">${escapeHtml(item.locale)} · original</span>`;
  }
  return `<span class="badge translation">${escapeHtml(item.locale)} · traduction</span>`;
}

function renderLogin() {
  app.innerHTML = `
    <div class="login-shell">
      <form class="login-card" id="login-form">
        <div class="login-toolbar">
          <div class="lang-switcher login-lang">
            ${ADMIN_LOCALES.map(
              (lang) => `
              <button type="button" class="lang-btn ${state.uiLang === lang ? "active" : ""}" data-ui-lang="${lang}">${lang.toUpperCase()}</button>`,
            ).join("")}
          </div>
          <button type="button" class="theme-chip" data-theme-toggle="1" title="${escapeHtml(state.theme === "dark" ? t("lightMode") : t("darkMode"))}">
            ${iconSvg(state.theme === "dark" ? "sun" : "moon")}
          </button>
        </div>
        <img class="login-logo" src="${OGLO_LOGO}" alt="Oglo Nuts" />
        <h1>${t("backOffice")}</h1>
        <p>${t("manageHint")}</p>
        <div class="field">
          <label>${t("email")}</label>
          <input name="email" type="email" value="admin@oglonuts.com" required />
        </div>
        <div class="field">
          <label>${t("password")}</label>
          <input name="password" type="password" required />
        </div>
        ${state.error ? `<p class="error">${escapeHtml(state.error)}</p>` : ""}
        <button class="btn" type="submit">${t("signIn")}</button>
      </form>
    </div>
  `;
  app.querySelectorAll("[data-ui-lang]").forEach((btn) => {
    btn.addEventListener("click", () => setUiLang(btn.dataset.uiLang));
  });
  app.querySelector("[data-theme-toggle]")?.addEventListener("click", toggleTheme);
  document.getElementById("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = formDataFrom(event.target);
    try {
      await login(data.email, data.password);
    } catch (err) {
      state.error = err.message;
      render();
    }
  });
}

function renderDashboard() {
  const d = state.dashboard;
  if (!d) {
    app.innerHTML = shell(`<div class="topbar"><h2>${t("dashboard")}</h2></div><p class="muted">${t("loading")}</p>`);
    return;
  }
  const maxLocale = Math.max(1, ...d.locales.pages.map((x) => x.c));
  app.innerHTML = shell(`
    <div class="topbar">
      <div>
        <h2>${t("dashboard")}</h2>
        <p class="muted">${t("hello")} ${escapeHtml(state.admin?.name || "")} · ${t("role")} ${escapeHtml(state.admin?.role || "admin")}</p>
      </div>
      <div class="row-actions">
        <button class="btn secondary" data-nav="pages">${t("pages")}</button>
        <button class="btn secondary" data-nav="reports">${t("reports")}</button>
        <button class="btn" data-nav="profile">${t("profile")}</button>
      </div>
    </div>
    <div class="cards">
      <button class="card card-action" data-nav="pages"><div class="label"><span class="nav-icon">${iconSvg("file")}</span>${t("pages")}</div><div class="value">${d.counts.pages}</div></button>
      <button class="card card-action" data-nav="posts"><div class="label"><span class="nav-icon">${iconSvg("pen")}</span>${t("posts")}</div><div class="value">${d.counts.posts}</div></button>
      <button class="card card-action" data-nav="faqs"><div class="label"><span class="nav-icon">${iconSvg("help")}</span>${t("faqs")}</div><div class="value">${d.counts.faqs}</div></button>
      <button class="card card-action" data-nav="brands"><div class="label"><span class="nav-icon">${iconSvg("tag")}</span>${t("brands")}</div><div class="value">${d.counts.brands}</div></button>
    </div>
    <div class="dash-grid" style="margin-top:16px">
      <div class="card">
        <strong>Couverture traductions</strong>
        <div class="value" style="font-size:2.2rem">${d.translations.coveragePct}%</div>
        <p class="muted">${d.translations.sourcePages} originaux · ${d.translations.translatedPages} traductions</p>
        <div class="meter"><span style="width:${Math.min(100, d.translations.coveragePct)}%"></span></div>
      </div>
      <div class="card">
        <strong>Santé API</strong>
        <p class="muted">Node ${escapeHtml(d.health.node)} · uptime ${d.health.uptimeSec}s</p>
        <p class="muted">Cache entries: ${d.health.cache.entries} · hits ${d.health.cache.hits}</p>
        <div class="row-actions" style="margin-top:12px">
          <button class="btn secondary" data-nav="settings" data-settings-tab="performance">Performance</button>
          <button class="btn secondary" data-nav="reports">Versions</button>
        </div>
      </div>
      <div class="card">
        <strong>Pages par langue</strong>
        <div class="bars">
          ${d.locales.pages
            .map(
              (row) => `
            <div class="bar-row">
              <span>${escapeHtml(row.locale)}</span>
              <div class="bar"><i style="width:${Math.round((row.c / maxLocale) * 100)}%"></i></div>
              <strong>${row.c}</strong>
            </div>`,
            )
            .join("")}
        </div>
      </div>
    </div>
    <div class="dash-grid" style="margin-top:16px">
      <div class="card">
        <strong>Pages récentes</strong>
        <ul class="dash-list">
          ${d.recent.pages
            .map(
              (p) => `
            <li>
              <button class="linkish" data-visual="${p.id}">${escapeHtml(p.title)}</button>
              <span class="muted">${escapeHtml(p.locale)} · ${escapeHtml(p.route)}</span>
            </li>`,
            )
            .join("")}
        </ul>
      </div>
      <div class="card">
        <strong>Posts récents</strong>
        <ul class="dash-list">
          ${d.recent.posts
            .map(
              (p) => `
            <li>
              <span>${escapeHtml(p.title)}</span>
              <span class="muted">${escapeHtml(p.locale)} · ${escapeHtml(p.status)}</span>
            </li>`,
            )
            .join("")}
        </ul>
      </div>
    </div>
  `);
}

function pageActionsMenu(page, { forTranslations = false } = {}) {
  return `
    <div class="menu">
      <button type="button" class="btn secondary menu-toggle" data-menu-toggle="${page.id}">${t("actions")} ▾</button>
      <div class="menu-panel" hidden data-menu-panel="${page.id}">
        <button type="button" data-visual="${page.id}">${t("editOnPage")}</button>
        <button type="button" data-blocks="${page.id}">${t("editAsBlock")}</button>
        ${
          forTranslations
            ? ""
            : `<button type="button" data-see-translations="${page.id}">${t("seeTranslations")}</button>`
        }
      </div>
    </div>
  `;
}

function renderPages() {
  app.innerHTML = shell(`
    <div class="topbar"><h2>${t("pages")}</h2></div>
    ${filtersBar("pages")}
    <table class="table">
      <thead>
        <tr><th>${t("title")}</th><th>${t("route")}</th><th>${t("language")}</th><th></th></tr>
      </thead>
      <tbody>
        ${state.pages
          .map(
            (page) => `
          <tr>
            <td>
              ${escapeHtml(page.title)}
              ${
                !page.is_source && page.source_title
                  ? `<div class="muted">${t("translationOf")} ${escapeHtml(page.source_title)} (EN)</div>`
                  : page.is_source
                    ? `<div class="muted">${t("originalLanguage")}</div>`
                    : ""
              }
            </td>
            <td><code>${escapeHtml(page.route)}</code></td>
            <td>${localeBadge(page)}</td>
            <td>${pageActionsMenu(page)}</td>
          </tr>`,
          )
          .join("")}
      </tbody>
    </table>
  `);
}

function renderTranslations() {
  const current = state.currentPage;
  const list = state.translations || [];
  app.innerHTML = shell(`
    <div class="topbar">
      <div>
        <h2>${t("translations")} · ${escapeHtml(current?.title || "")}</h2>
        <p class="muted">${t("chooseLanguage")}</p>
      </div>
    </div>
    <table class="table">
      <thead><tr><th>${t("language")}</th><th>${t("title")}</th><th>${t("route")}</th><th></th><th></th></tr></thead>
      <tbody>
        ${list
          .map(
            (page) => `
          <tr>
            <td><span class="badge">${escapeHtml(page.locale).toUpperCase()}</span></td>
            <td>${escapeHtml(page.title)}</td>
            <td><code>${escapeHtml(page.route)}</code></td>
            <td>${page.is_source || page.locale === "en" ? `<span class="badge source">${t("original")}</span>` : `<span class="badge translation">${t("translation")}</span>`}</td>
            <td>${pageActionsMenu(page, { forTranslations: true })}</td>
          </tr>`,
          )
          .join("")}
      </tbody>
    </table>
  `);
}

function renderVisual() {
  const page = state.currentPage;
  const token = encodeURIComponent(state.token || "");
  const previewUrl = `${window.OGLO_CONFIG.frontendUrl}${page.route}?cms=1&token=${token}`;
  app.innerHTML = `
    <div class="visual-full">
      <header class="visual-bar">
        ${backBtn("pages", t("pages"))}
        <div class="visual-bar-title">
          <strong>${escapeHtml(page.title)}</strong>
          <span class="muted">${escapeHtml(page.route)}</span>
        </div>
        <button class="btn secondary" data-blocks="${page.id}">${t("editAsBlock")}</button>
        <a class="btn secondary" href="${escapeHtml(previewUrl)}" target="_blank" rel="noreferrer">↗</a>
        <button type="button" class="theme-chip" data-theme-toggle="1" title="${escapeHtml(state.theme === "dark" ? t("lightMode") : t("darkMode"))}">
          ${iconSvg(state.theme === "dark" ? "sun" : "moon")}
        </button>
      </header>
      <iframe id="site-preview" class="visual-iframe" src="${escapeHtml(previewUrl)}" title="${escapeHtml(page.title)}"></iframe>
    </div>
  `;
}

function renderBlocks() {
  const page = state.currentPage;
  app.innerHTML = shell(`
    <div class="topbar">
      <div>
        <h2>${t("blocks")} · ${escapeHtml(page.title)}</h2>
      </div>
      <button class="btn secondary" data-visual="${page.id}">${t("editOnPage")}</button>
    </div>
    <div class="block-list">
      ${
        state.sections.length
          ? state.sections
              .map(
                (section) => `
        <article class="block-item">
          <div>
            <h3>${escapeHtml(section.label)}</h3>
            <div class="muted">${escapeHtml(section.block_description || section.label)}</div>
            <div class="muted" style="margin-top:4px">${escapeHtml(section.section_type)} · #${escapeHtml(section.section_key)}</div>
          </div>
          <button class="btn secondary" data-edit-block="${section.id}">${t("editAsBlock")}</button>
        </article>`,
              )
              .join("")
          : `<div class="card muted">—</div>`
      }
    </div>
  `);
}

function isImageField(key, value) {
  if (/image|logo|photo|avatar|featured/i.test(key)) return true;
  return typeof value === "string" && /\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(value);
}

function isHtmlDump(key, value) {
  if (key === "html" || key === "body") return true;
  if (typeof value !== "string") return false;
  return /<\/?[a-z][\s\S]*>/i.test(value) || looksLikeCssOrJs(value);
}

function looksLikeCssOrJs(text) {
  return /\{[\s\S]*\}|--[a-z-]+:|!important|function\s*\(/.test(String(text || ""));
}

function imageField(name, label, value = "") {
  const preview = value
    ? `<div class="media-preview"><img src="${escapeHtml(mediaUrl(value))}" alt="" /></div>`
    : `<div class="media-preview empty">${t("noImage")}</div>`;
  return `
    <div class="field media-field" data-media-field="${escapeHtml(name)}">
      <label>${escapeHtml(label)}</label>
      ${preview}
      <div class="media-actions">
        <label class="btn secondary media-upload-btn">
          ${t("uploadImage")}
          <input type="file" accept="image/*" data-upload-for="${escapeHtml(name)}" hidden />
        </label>
      </div>
      <input type="url" name="${escapeHtml(name)}" value="${escapeHtml(value || "")}" placeholder="https://…" />
      <p class="muted">${t("orPasteUrl")}</p>
    </div>
  `;
}

function formatUptime(sec = 0) {
  const s = Math.max(0, Number(sec) || 0);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}m`;
  return `${m}m ${s % 60}s`;
}

function contentField(key, value) {
  if (isHtmlDump(key, value)) return "";
  const str = typeof value === "string" ? value : JSON.stringify(value ?? "");
  if (isImageField(key, str)) return imageField(`content.${key}`, key, str);
  const isLong = str.length > 120 || /text|subtitle|description|excerpt/i.test(key);
  return `
    <div class="field">
      <label>${escapeHtml(key)}</label>
      ${
        isLong
          ? `<textarea name="content.${escapeHtml(key)}" rows="4">${escapeHtml(str)}</textarea>`
          : `<input name="content.${escapeHtml(key)}" value="${escapeHtml(str)}" />`
      }
    </div>
  `;
}

function bindMediaUploads(root = app) {
  root.querySelectorAll("[data-upload-for]").forEach((input) => {
    input.addEventListener("change", async () => {
      const file = input.files?.[0];
      if (!file) return;
      const targetName = input.dataset.uploadFor;
      const form = new FormData();
      form.append("file", file);
      form.append("title", file.name);
      try {
        const res = await fetch(`${window.OGLO_CONFIG.apiBase}/api/admin/media/upload`, {
          method: "POST",
          headers: { Authorization: `Bearer ${state.token}` },
          body: form,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Upload failed");
        const url = data.url || data.asset?.url;
        const field = root.querySelector(`[name="${CSS.escape(targetName)}"]`);
        if (field) field.value = url;
        const wrap = input.closest("[data-media-field]");
        const preview = wrap?.querySelector(".media-preview");
        if (preview) {
          preview.classList.remove("empty");
          preview.innerHTML = `<img src="${escapeHtml(mediaUrl(url))}" alt="" />`;
        }
        state.notice = "Image uploadée.";
      } catch (err) {
        state.error = err.message;
        render();
      }
    });
  });
}

function renderBlockEdit() {
  const page = state.currentPage;
  const section = selectedSection();
  if (!section) {
    state.view = "blocks";
    renderBlocks();
    return;
  }
  const content = section.content || {};
  const fields = Object.entries(content).filter(([key, value]) => !isHtmlDump(key, value));
  app.innerHTML = shell(`
    <div class="topbar">
      <div>
        <h2>${t("editAsBlock")}</h2>
      </div>
    </div>
    <form id="block-form" class="card form-grid">
      <div class="field">
        <label>${t("title")}</label>
        <input name="label" id="block-label" value="${escapeHtml(section.label)}" required />
      </div>
      <div class="field">
        <label>${t("title")} · desc</label>
        <input name="blockDescription" id="block-description" value="${escapeHtml(section.block_description || section.label)}" readonly />
      </div>
      <div class="field">
        <label>${t("status")}</label>
        <select name="isVisible">
          <option value="true" ${section.is_visible !== false ? "selected" : ""}>${t("active")}</option>
          <option value="false" ${section.is_visible === false ? "selected" : ""}>${t("disabled")}</option>
        </select>
      </div>
      ${fields.map(([key, value]) => contentField(key, value)).join("")}
      <div class="form-actions"><button class="btn" type="submit">${t("save")}</button></div>
    </form>
  `);

  const labelInput = document.getElementById("block-label");
  const descInput = document.getElementById("block-description");
  labelInput?.addEventListener("input", () => {
    descInput.value = labelInput.value;
  });
  bindMediaUploads();

  document.getElementById("block-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await saveSection(formDataFrom(event.target));
    } catch (err) {
      state.error = err.message;
      render();
    }
  });
}

function renderPosts() {
  app.innerHTML = shell(`
    <div class="topbar">
      <h2>${t("posts")}</h2>
      <button class="btn" data-new-post="1">${t("newPost")}</button>
    </div>
    ${filtersBar("posts")}
    <table class="table">
      <thead><tr><th class="thumb-col">${t("image")}</th><th>${t("title")}</th><th>${t("language")}</th><th>${t("status")}</th><th></th></tr></thead>
      <tbody>
        ${state.posts
          .map(
            (post) => `
          <tr>
            <td>${tableThumbnail(post.featured_image, post.title)}</td>
            <td>${escapeHtml(post.title)}</td>
            <td>${localeBadge(post)}</td>
            <td>${escapeHtml(post.status)}</td>
            <td><button class="btn secondary" data-edit-post="${post.id}">${t("edit")}</button></td>
          </tr>`,
          )
          .join("")}
      </tbody>
    </table>
  `);
}

function tableThumbnail(url, alt = "") {
  return url
    ? `<img class="table-thumb" src="${escapeHtml(mediaUrl(url))}" alt="${escapeHtml(alt)}" />`
    : `<span class="table-thumb empty" aria-hidden="true">—</span>`;
}

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return escapeHtml(value);
  return escapeHtml(
    new Intl.DateTimeFormat(state.uiLang, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date),
  );
}

function metaPanel(entity, { status, locale } = {}) {
  if (!entity) return "";
  const author = entity.author_name || entity.author?.name || entity.created_by_name || "—";
  return `
    <aside class="card meta-panel">
      <h3>${t("meta")}</h3>
      <dl>
        <div><dt>${t("created")}</dt><dd>${formatDateTime(entity.created_at)}</dd></div>
        <div><dt>${t("updated")}</dt><dd>${formatDateTime(entity.updated_at)}</dd></div>
        <div><dt>${t("status")}</dt><dd>${escapeHtml(status || entity.status || "—")}</dd></div>
        ${locale ? `<div><dt>${t("language")}</dt><dd>${escapeHtml(locale.toUpperCase())}</dd></div>` : ""}
        <div><dt>${t("author")}</dt><dd>${escapeHtml(author)}</dd></div>
        ${entity.published_at ? `<div><dt>${t("published")}</dt><dd>${formatDateTime(entity.published_at)}</dd></div>` : ""}
      </dl>
    </aside>
  `;
}

function historyPanel() {
  return `
    <section class="card history-panel">
      <h3>${t("history")}</h3>
      ${
        state.entityLogs.length
          ? `<ul class="history-list">${state.entityLogs
              .map(
                (log) => `
                <li>
                  <div><strong>${escapeHtml(log.actor_name || t("system"))}</strong> · ${escapeHtml(log.action || "")}</div>
                  <p>${escapeHtml(log.summary || "")}</p>
                  <time>${formatDateTime(log.created_at)}</time>
                </li>`,
              )
              .join("")}</ul>`
          : `<p class="muted">${t("noHistory")}</p>`
      }
    </section>
  `;
}

function renderPostDetail() {
  const post = state.editingPost;
  const isNew = state.view === "post-new";
  const sourceOptions = state.posts.filter((item) => item.id !== post?.id);
  const sourceOptionsHtml = sourceOptions
    .map(
      (item) =>
        `<option value="${item.id}" ${post?.translation_of === item.id ? "selected" : ""}>${escapeHtml(item.title)} (${escapeHtml(item.locale).toUpperCase()})</option>`,
    )
    .join("");
  const postMeta = metaPanel(post, { status: post?.status, locale: post?.locale });
  const postHistory = isNew ? "" : historyPanel();
  app.innerHTML = shell(`
    <div class="topbar"><h2>${isNew ? t("newPost") : escapeHtml(post?.title || t("posts"))}</h2></div>
    <div class="detail-layout">
      <form id="post-form" class="card form-grid">
        <div class="split">
          <div class="field"><label>Title</label><input name="title" value="${escapeHtml(post?.title || "")}" required /></div>
          <div class="field"><label>Slug</label><input name="slug" value="${escapeHtml(post?.slug || "")}" required /></div>
        </div>
        <div class="split">
          <div class="field"><label>Locale</label>
            <select name="locale">
              ${LOCALES.map((l) => `<option value="${l}" ${post?.locale === l ? "selected" : ""}>${l}</option>`).join("")}
            </select>
          </div>
          <div class="field"><label>Status</label>
            <select name="status">
              ${["draft", "published"]
                .map((s) => `<option value="${s}" ${post?.status === s ? "selected" : ""}>${s}</option>`)
                .join("")}
            </select>
          </div>
        </div>
        <div class="field source-combobox">
          <label>${t("translationOf")}</label>
          <input type="search" data-post-source-filter placeholder="${escapeHtml(t("searchPosts"))}" />
          <div class="select-wrap">
            <select name="translationOf" data-post-source-select>
              <option value="">${t("none")}</option>
              ${sourceOptionsHtml}
            </select>
          </div>
        </div>
        <div class="field"><label>Excerpt</label><textarea name="excerpt" rows="3">${escapeHtml(post?.excerpt || "")}</textarea></div>
        <div class="field">
          <label>Body</label>
          <textarea name="body" rows="8">${escapeHtml(post?.body || "")}</textarea>
        </div>
        ${imageField("featuredImage", t("featuredImage"), post?.featured_image || "")}
        <section class="form-section">
          <h3>${t("seoRequired")}</h3>
          <div class="field"><label>${t("seoTitle")}</label><input name="seoTitle" value="${escapeHtml(post?.seo_title || "")}" required /></div>
          <div class="field"><label>${t("seoDescription")}</label><textarea name="seoDescription" rows="3" required>${escapeHtml(post?.seo_description || "")}</textarea></div>
        </section>
        <div class="form-actions"><button class="btn" type="submit">${t("save")}</button></div>
      </form>
      <div class="detail-sidebar">
        ${postMeta}
        ${postHistory}
      </div>
    </div>
  `);
  bindMediaUploads();
  const filter = app.querySelector("[data-post-source-filter]");
  const select = app.querySelector("[data-post-source-select]");
  filter?.addEventListener("input", () => {
    const query = filter.value.trim().toLocaleLowerCase();
    [...select.options].forEach((option, index) => {
      option.hidden = index > 0 && !option.textContent.toLocaleLowerCase().includes(query);
    });
  });
  document.getElementById("post-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await savePost(formDataFrom(event.target), post?.id);
    } catch (err) {
      state.error = err.message;
      render();
    }
  });
}

function stripHtmlSafe(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function renderFaqs() {
  app.innerHTML = shell(`
    <div class="topbar">
      <h2>${t("faqs")}</h2>
      <button class="btn" data-new-faq="1">${t("newFaq")}</button>
    </div>
    ${filtersBar("faqs")}
    <table class="table">
      <thead><tr><th>Question</th><th>Page</th><th>Locale</th><th></th></tr></thead>
      <tbody>
        ${state.faqs
          .map(
            (faq) => `
          <tr>
            <td>${escapeHtml(faq.question)}</td>
            <td>${escapeHtml(faq.page_title || "—")}</td>
            <td>${localeBadge(faq)}</td>
            <td><button class="btn secondary" data-edit-faq="${faq.id}">${t("edit")}</button></td>
          </tr>`,
          )
          .join("")}
      </tbody>
    </table>
  `);
}

function renderFaqDetail() {
  const faq = state.editingFaq;
  const isNew = state.view === "faq-new";
  app.innerHTML = shell(`
    <div class="topbar"><h2>${isNew ? t("newFaq") : escapeHtml(faq?.question || t("faqs"))}</h2></div>
    <div class="detail-layout">
      <form id="faq-form" class="card form-grid">
        <div class="field"><label>Question</label><input name="question" value="${escapeHtml(faq?.question || "")}" required /></div>
        <div class="field"><label>Answer</label><textarea name="answer" rows="4" required>${escapeHtml(faq?.answer || "")}</textarea></div>
        <div class="split">
          <div class="field">
            <label>Page</label>
            <select name="pageId">
              <option value="">—</option>
              ${state.pages
                .map(
                  (p) =>
                    `<option value="${p.id}" ${faq?.page_id === p.id ? "selected" : ""}>${escapeHtml(p.title)} (${escapeHtml(p.locale)})</option>`,
                )
                .join("")}
            </select>
          </div>
          <div class="field">
            <label>Locale</label>
            <select name="locale">
              ${LOCALES.map((l) => `<option value="${l}" ${faq?.locale === l ? "selected" : ""}>${l}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="split">
          <div class="field"><label>Sort order</label><input name="sortOrder" type="number" value="${escapeHtml(faq?.sort_order ?? 0)}" /></div>
          <div class="field"><label>Published</label>
            <select name="isPublished">
              <option value="true" ${faq?.is_published !== false ? "selected" : ""}>Yes</option>
              <option value="false" ${faq?.is_published === false ? "selected" : ""}>No</option>
            </select>
          </div>
        </div>
        <div class="form-actions"><button class="btn" type="submit">${t("save")}</button></div>
      </form>
      <div class="detail-sidebar">
        ${metaPanel(faq, {
          status: faq ? (faq.is_published ? t("published") : t("draft")) : "",
          locale: faq?.locale,
        })}
        ${!isNew ? historyPanel() : ""}
      </div>
    </div>
  `);
  document.getElementById("faq-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await saveFaq(formDataFrom(event.target), faq?.id);
    } catch (err) {
      state.error = err.message;
      render();
    }
  });
}

function renderBrands() {
  app.innerHTML = shell(`
    <div class="topbar">
      <h2>${t("brands")}</h2>
      <button class="btn" data-new-brand="1">${t("newBrand")}</button>
    </div>
    ${filtersBar("brands", { withLocale: false })}
    <table class="table">
      <thead><tr><th class="thumb-col">${t("image")}</th><th>${t("title")}</th><th>Slug</th><th>Tagline</th><th></th></tr></thead>
      <tbody>
        ${state.brands
          .map(
            (brand) => `
          <tr>
            <td>${tableThumbnail(brand.logo_url || brand.image_url, brand.name)}</td>
            <td>${escapeHtml(brand.name)}</td>
            <td>${escapeHtml(brand.slug)}</td>
            <td>${escapeHtml(brand.tagline)}</td>
            <td><button class="btn secondary" data-edit-brand="${brand.id}">${t("edit")}</button></td>
          </tr>`,
          )
          .join("")}
      </tbody>
    </table>
  `);
}

function renderBrandDetail() {
  const brand = state.editingBrand;
  const isNew = state.view === "brand-new";
  app.innerHTML = shell(`
    <div class="topbar"><h2>${isNew ? t("newBrand") : escapeHtml(brand?.name || t("brands"))}</h2></div>
    <div class="detail-layout">
      <form id="brand-form" class="card form-grid">
        <div class="split">
          <div class="field"><label>Name</label><input name="name" value="${escapeHtml(brand?.name || "")}" required /></div>
          <div class="field"><label>Slug</label><input name="slug" value="${escapeHtml(brand?.slug || "")}" required /></div>
        </div>
        <div class="field"><label>Tagline</label><input name="tagline" value="${escapeHtml(brand?.tagline || "")}" /></div>
        <div class="field"><label>Description</label><textarea name="description" rows="4">${escapeHtml(brand?.description || "")}</textarea></div>
        ${imageField("logoUrl", t("logo"), brand?.logo_url || "")}
        ${imageField("imageUrl", t("image"), brand?.image_url || "")}
        <div class="split">
          <div class="field"><label>Sort order</label><input name="sortOrder" type="number" value="${escapeHtml(brand?.sort_order ?? 0)}" /></div>
          <div class="field"><label>Published</label>
            <select name="isPublished">
              <option value="true" ${brand?.is_published !== false ? "selected" : ""}>Yes</option>
              <option value="false" ${brand?.is_published === false ? "selected" : ""}>No</option>
            </select>
          </div>
        </div>
        <div class="form-actions"><button class="btn" type="submit">${t("save")}</button></div>
      </form>
      <div class="detail-sidebar">
        ${metaPanel(brand, {
          status: brand ? (brand.is_published ? t("published") : t("draft")) : "",
        })}
        ${!isNew ? historyPanel() : ""}
      </div>
    </div>
  `);
  bindMediaUploads();
  document.getElementById("brand-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await saveBrand(formDataFrom(event.target), brand?.id);
    } catch (err) {
      state.error = err.message;
      render();
    }
  });
}

function settingsTabs() {
  const tabs = [
    ["general", t("general")],
    ["performance", t("performance")],
    ["users", t("users")],
  ];
  return `
    <div class="tabs">
      ${tabs
        .map(
          ([id, label]) => `
        <button type="button" class="tab ${state.settingsTab === id ? "active" : ""}" data-settings-tab="${id}">${label}</button>`,
        )
        .join("")}
    </div>
  `;
}

function renderSettingsGeneral() {
  const general = state.settings.general || {};
  const socials = general.socials || {};
  return `
    <form id="settings-form" class="card form-grid">
      <div class="field"><label>Frontend URL</label>
        <input name="frontendUrl" value="${escapeHtml(window.OGLO_CONFIG.frontendUrl)}" />
      </div>
      <div class="field"><label>Brand name</label><input name="brandName" value="${escapeHtml(general.brandName || "")}" /></div>
      <div class="split">
        <div class="field"><label>${t("email")}</label><input name="email" value="${escapeHtml(general.email || "")}" /></div>
        <div class="field"><label>Export email</label><input name="exportEmail" value="${escapeHtml(general.exportEmail || "")}" /></div>
      </div>
      <div class="field"><label>Phones</label><textarea name="phones" rows="3">${escapeHtml((general.phones || []).join("\n"))}</textarea></div>
      <div class="field"><label>Address</label><textarea name="address" rows="2">${escapeHtml(general.address || "")}</textarea></div>
      <div class="field"><label>Catalogue URL</label><input name="catalogueUrl" value="${escapeHtml(general.catalogueUrl || "")}" /></div>
      <div class="split">
        <div class="field"><label>Instagram</label><input name="instagram" value="${escapeHtml(socials.instagram || "")}" /></div>
        <div class="field"><label>Facebook</label><input name="facebook" value="${escapeHtml(socials.facebook || "")}" /></div>
      </div>
      <div class="split">
        <div class="field"><label>LinkedIn</label><input name="linkedin" value="${escapeHtml(socials.linkedin || "")}" /></div>
        <div class="field"><label>WhatsApp</label><input name="whatsapp" value="${escapeHtml(socials.whatsapp || "")}" /></div>
      </div>
      <div class="form-actions"><button class="btn" type="submit" ${can("settings.edit") ? "" : "disabled"}>${t("save")}</button></div>
    </form>
    <div class="card backup-card" style="margin-top:16px">
      <div>
        <strong>${t("launchBackup")}</strong>
        <p class="muted">${t("backupHint")}</p>
      </div>
      <button class="btn secondary" type="button" data-launch-backup="1" ${can("settings.edit") ? "" : "disabled"}>${t("launchBackup")}</button>
    </div>
  `;
}

function renderSettingsPerformance() {
  const p = state.performance;
  if (!p) {
    return can("performance.view")
      ? `<div class="card muted">${t("loading")}</div>`
      : `<div class="card muted">performance.view</div>`;
  }
  const m = p.metrics || {};
  return `
    <div class="cards">
      <div class="card metric-card"><div class="label">${t("uptime")}</div><div class="value">${formatUptime(p.uptimeSec)}</div><div class="muted">${escapeHtml(p.platform || "")}</div></div>
      <div class="card metric-card"><div class="label">${t("responseTime")}</div><div class="value">${m.apiDbQueryMs ?? "—"} ms</div><div class="muted">DB probe</div></div>
      <div class="card metric-card"><div class="label">${t("eventLoop")}</div><div class="value">${m.eventLoopLagMs ?? "—"} ms</div><div class="muted">Node lag</div></div>
      <div class="card metric-card"><div class="label">${t("cpuLoad")}</div><div class="value">${m.loadAvg1m ?? "—"}</div><div class="muted">1m / 5m ${m.loadAvg5m ?? "—"}</div></div>
    </div>
    <div class="cards" style="margin-top:16px">
      <div class="card metric-card"><div class="label">${t("heap")}</div><div class="value">${p.memory.heapUsedMb} MB</div><div class="muted">/ ${p.memory.heapTotalMb} MB</div></div>
      <div class="card metric-card"><div class="label">${t("memoryRss")}</div><div class="value">${p.memory.rssMb} MB</div><div class="muted">sys ${m.systemUsedMemPct ?? "—"}%</div></div>
      <div class="card metric-card"><div class="label">${t("cacheHits")}</div><div class="value">${p.cache.hits}</div><div class="muted">${t("cacheEntries")}: ${p.cache.entries}</div></div>
      <div class="card metric-card"><div class="label">${t("contentStats")}</div><div class="value">${p.content.pages}</div><div class="muted">${p.content.posts} posts · ${p.content.faqs} faqs</div></div>
    </div>
    <div class="card" style="margin-top:16px">
      <strong>Cache</strong>
      <p class="muted">${t("lastClear")}: ${escapeHtml(p.cache.lastClearedAt || t("never"))}</p>
      <p class="muted">Overrides: ${p.content.pagesWithOverrides} · CPUs: ${p.cpus || "—"} · ${escapeHtml(p.node || "")}</p>
      <button class="btn" data-clear-cache="1" ${can("performance.cache") ? "" : "disabled"}>${t("clearCache")}</button>
    </div>
  `;
}

function permissionChecks(selected = [], role = "content_editor") {
  const groups = {};
  for (const perm of state.userMeta.permissions || []) {
    if (!groups[perm.group]) groups[perm.group] = [];
    groups[perm.group].push(perm);
  }
  const locked = role === "admin";
  return Object.entries(groups)
    .map(
      ([group, items]) => `
      <fieldset class="perm-group">
        <legend>${escapeHtml(group)}</legend>
        <div class="perm-grid">
          ${items
            .map(
              (item) => `
            <label class="check">
              <input type="checkbox" name="perm" value="${escapeHtml(item.key)}"
                ${selected.includes(item.key) || locked ? "checked" : ""}
                ${locked ? "disabled" : ""} />
              ${escapeHtml(item.label)}
            </label>`,
            )
            .join("")}
        </div>
      </fieldset>`,
    )
    .join("");
}

function renderSettingsUsers() {
  if (!can("users.view") && !state.users.length) {
    return `<div class="card muted">Permission manquante : users.view</div>`;
  }
  const editing = state.editingUser;
  const selected = editing?.permissions || [];
  return `
    <div class="topbar" style="margin-top:8px">
      <h3 style="margin:0">${t("users")} & ${t("permissions")}</h3>
      ${can("users.manage") ? `<button class="btn" data-new-user="1">${t("newUser")}</button>` : ""}
    </div>
    <table class="table">
      <thead><tr><th>${t("title")}</th><th>${t("email")}</th><th>${t("role")}</th><th>${t("status")}</th><th></th></tr></thead>
      <tbody>
        ${state.users
          .map(
            (user) => `
          <tr>
            <td>${escapeHtml(user.name)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td><span class="badge">${escapeHtml(user.role)}</span></td>
            <td>${user.is_active ? t("active") : t("disabled")}</td>
            <td class="row-actions">
              ${can("users.manage") ? `<button class="btn secondary" data-edit-user="${user.id}">${t("permissions")}</button>` : ""}
            </td>
          </tr>`,
          )
          .join("")}
      </tbody>
    </table>
    <div id="user-form-slot">
      ${
        editing
          ? `
        <div class="card" style="margin-top:16px">
          <h3>${editing.id ? t("users") : t("newUser")}</h3>
          <form id="user-form" class="form-grid">
            <div class="split">
              <div class="field"><label>${t("title")}</label><input name="name" value="${escapeHtml(editing.name || "")}" required /></div>
              <div class="field"><label>${t("email")}</label><input name="email" type="email" value="${escapeHtml(editing.email || "")}" required /></div>
            </div>
            <div class="split">
              <div class="field"><label>${t("role")}</label>
                <select name="role" id="user-role">
                  ${(state.userMeta.roles || [])
                    .map(
                      (r) =>
                        `<option value="${escapeHtml(r.key)}" ${editing.role === r.key ? "selected" : ""}>${escapeHtml(r.label)}</option>`,
                    )
                    .join("")}
                </select>
              </div>
              <div class="field"><label>${t("status")}</label>
                <select name="isActive">
                  <option value="true" ${editing.is_active !== false ? "selected" : ""}>${t("active")}</option>
                  <option value="false" ${editing.is_active === false ? "selected" : ""}>${t("disabled")}</option>
                </select>
              </div>
            </div>
            <div class="field"><label>${t("password")}</label>
              <input name="password" type="password" ${editing.id ? "" : "required"} />
            </div>
            ${imageField("avatarUrl", t("profilePhoto"), editing.avatar_url || "")}
            <div>
              <strong>Permissions détaillées</strong>
              <p class="muted">Chaque case peut être cochée / décochée (sauf profil Admin = tout).</p>
              <div id="perm-box">${permissionChecks(selected, editing.role || "content_editor")}</div>
            </div>
            <div class="row-actions">
              <button class="btn" type="submit">Save user</button>
              <button class="btn secondary" type="button" data-cancel-user="1">Cancel</button>
              ${
                editing.id && editing.id !== state.admin?.id
                  ? `<button class="btn secondary" type="button" data-delete-user="${editing.id}">Delete</button>`
                  : ""
              }
            </div>
          </form>
        </div>`
          : ""
      }
    </div>
  `;
}

function renderSettings() {
  let body = "";
  if (state.settingsTab === "performance") body = renderSettingsPerformance();
  else if (state.settingsTab === "users") body = renderSettingsUsers();
  else body = renderSettingsGeneral();

  app.innerHTML = shell(`
    <div class="topbar"><h2>${t("settings")}</h2></div>
    ${settingsTabs()}
    ${body}
  `);

  if (state.settingsTab === "general") {
    document.getElementById("settings-form")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = formDataFrom(event.target);
      window.OGLO_CONFIG.frontendUrl = data.frontendUrl || window.OGLO_CONFIG.frontendUrl;
      localStorage.setItem("oglonuts_frontend_url", window.OGLO_CONFIG.frontendUrl);
      try {
        await saveSettings(data);
      } catch (err) {
        state.error = err.message;
        render();
      }
    });
  }
  if (state.settingsTab === "users") bindMediaUploads();
}

function renderReports() {
  const r = state.report;
  if (!r) {
    app.innerHTML = shell(`<div class="topbar"><h2>${t("reports")}</h2></div><p class="muted">${t("loading")}</p>`);
    return;
  }
  const outdated = [...(r.backend.outdated || []), ...(r.frontend.outdated || [])];
  app.innerHTML = shell(`
    <div class="topbar">
      <div>
        <h2>${t("reports")}</h2>
        <p class="muted">${t("generatedAt")}: ${formatDateTime(r.generatedAt)} · ${t("author")}: ${escapeHtml(state.admin?.name || "—")}</p>
      </div>
      <button class="btn secondary" data-nav="reports">${t("refresh")}</button>
    </div>
    <div class="cards">
      <div class="card metric-card"><div class="label">Node</div><div class="value">${escapeHtml(r.runtime.node)}</div></div>
      <div class="card metric-card"><div class="label">Express</div><div class="value">${escapeHtml(String(r.runtime.express))}</div></div>
      <div class="card metric-card"><div class="label">Vite</div><div class="value">${escapeHtml(r.frontend.vite || "—")}</div></div>
      <div class="card metric-card"><div class="label">React</div><div class="value">${escapeHtml(r.frontend.react || "—")}</div></div>
    </div>
    <div class="card" style="margin-top:16px">
      <strong>${t("recommendations")}</strong>
      <ul>${r.recommendations.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>
    </div>
    <div class="card" style="margin-top:16px">
      <strong>${t("packagesToUpdate")} (${outdated.length})</strong>
      ${
        outdated.length
          ? `<table class="table" style="margin-top:12px">
              <thead><tr><th>Package</th><th>Current</th><th>Wanted</th><th>Latest</th></tr></thead>
              <tbody>
                ${outdated
                  .map(
                    (pkg) => `
                  <tr>
                    <td>${escapeHtml(pkg.name)}</td>
                    <td>${escapeHtml(pkg.current || "—")}</td>
                    <td>${escapeHtml(pkg.wanted || "—")}</td>
                    <td>${escapeHtml(pkg.latest || "—")}</td>
                  </tr>`,
                  )
                  .join("")}
              </tbody>
            </table>`
          : `<p class="muted">${t("allUpToDate")}</p>`
      }
    </div>
    <div class="dash-grid" style="margin-top:16px">
      <div class="card">
        <strong>${t("backendDeps")}</strong>
        <ul class="dash-list">
          ${(r.backend.dependencies || [])
            .map((d) => `<li><span>${escapeHtml(d.name)}</span><span class="muted">${escapeHtml(d.version)}</span></li>`)
            .join("")}
        </ul>
      </div>
      <div class="card">
        <strong>${t("frontendDeps")}</strong>
        <ul class="dash-list">
          ${(r.frontend.dependencies || [])
            .map((d) => `<li><span>${escapeHtml(d.name)}</span><span class="muted">${escapeHtml(d.version)}</span></li>`)
            .join("")}
        </ul>
      </div>
    </div>
    ${
      state.recentLogsAvailable
        ? `<div class="card" style="margin-top:16px">
            <strong>${t("recentActivity")}</strong>
            ${
              state.recentLogs.length
                ? `<ul class="history-list">
                    ${state.recentLogs
                      .map(
                        (log) => `<li>
                          <div><strong>${escapeHtml(log.actor_name || t("system"))}</strong> · ${escapeHtml(log.action || "")}</div>
                          <p>${escapeHtml(log.summary || "")}</p>
                          <time>${formatDateTime(log.created_at)}</time>
                        </li>`,
                      )
                      .join("")}
                  </ul>`
                : `<p class="muted">${t("noHistory")}</p>`
            }
          </div>`
        : ""
    }
  `);
}

function renderProfile() {
  const p = state.profile || state.admin || {};
  app.innerHTML = shell(`
    <div class="topbar"><h2>${t("profile")}</h2></div>
    <div class="profile-hero card">
      <img class="profile-avatar" src="${escapeHtml(avatarUrl(p))}" alt="" />
      <div>
        <h3>${escapeHtml(p.name || "")}</h3>
        <p class="muted">${escapeHtml(p.email || "")}</p>
        <span class="badge source">${escapeHtml(p.role || "admin")}</span>
      </div>
    </div>
    <form id="profile-form" class="card form-grid" style="margin-top:16px">
      <div class="split">
        <div class="field"><label>${t("title")}</label><input name="name" value="${escapeHtml(p.name || "")}" required /></div>
        <div class="field"><label>${t("email")}</label><input name="email" type="email" value="${escapeHtml(p.email || "")}" required /></div>
      </div>
      ${imageField("avatarUrl", t("profilePhoto"), p.avatar_url || "")}
      <div class="field"><label>${t("role")}</label><input value="${escapeHtml(p.role || "admin")}" disabled /></div>
      <div class="split">
        <div class="field"><label>${t("password")}</label><input name="currentPassword" type="password" placeholder="current" /></div>
        <div class="field"><label>${t("password")} ★</label><input name="password" type="password" placeholder="new" /></div>
      </div>
      <p class="muted">${t("permissions")}: ${(p.permissions || []).length || "admin"}</p>
      <button class="btn" type="submit">${t("saveProfile")}</button>
    </form>
  `);
  bindMediaUploads();
  document.getElementById("profile-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const data = formDataFrom(event.target);
      const body = {
        name: data.name,
        email: data.email,
        avatarUrl: data.avatarUrl,
      };
      if (data.password) {
        body.password = data.password;
        body.currentPassword = data.currentPassword;
      }
      const res = await api("/api/admin/profile", { method: "PATCH", body });
      state.profile = res.profile;
      state.admin = { ...state.admin, ...res.profile };
      state.notice = "Profil mis à jour.";
      syncHash({ replace: true });
      render();
    } catch (err) {
      state.error = err.message;
      render();
    }
  });
}

function bindShellEvents() {
  app.querySelectorAll("[data-ui-lang]").forEach((btn) => {
    btn.addEventListener("click", () => setUiLang(btn.dataset.uiLang));
  });
  app.querySelector("[data-theme-toggle]")?.addEventListener("click", toggleTheme);

  app.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.dataset.nav;
      const settingsTab = btn.dataset.settingsTab;
      if (view === "settings") {
        setView("settings", { settingsTab: settingsTab || state.settingsTab || "general" });
        return;
      }
      setView(view);
    });
  });
  app.querySelector("[data-action='logout']")?.addEventListener("click", logout);

  app.querySelector("[data-launch-backup]")?.addEventListener("click", async () => {
    try {
      const res = await fetch(`${window.OGLO_CONFIG.apiBase}/api/admin/backup/create`, {
        method: "POST",
        headers: { Authorization: `Bearer ${state.token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Backup failed");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `oglonuts-backup-${stamp}.json`;
      a.click();
      URL.revokeObjectURL(url);
      state.notice = t("backupDone");
      render();
    } catch (err) {
      state.error = err.message;
      render();
    }
  });

  app.querySelectorAll("[data-menu-toggle]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      const id = btn.dataset.menuToggle;
      app.querySelectorAll("[data-menu-panel]").forEach((panel) => {
        if (panel.dataset.menuPanel === id) panel.hidden = !panel.hidden;
        else panel.hidden = true;
      });
    });
  });

  app.querySelectorAll("[data-see-translations]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await applyRoute({ view: "translations", pageId: btn.dataset.seeTranslations });
      } catch (err) {
        state.error = err.message;
        render();
      }
    });
  });

  app.querySelectorAll("[data-translate-page]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        state.notice = "Choisis une langue liée pour éditer sa traduction.";
        await applyRoute({ view: "translations", pageId: btn.dataset.translatePage });
      } catch (err) {
        state.error = err.message;
        render();
      }
    });
  });

  app.querySelectorAll("[data-settings-tab]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.editingUser = null;
      await applyRoute({ view: "settings", settingsTab: btn.dataset.settingsTab });
    });
  });

  app.querySelector("[data-clear-cache]")?.addEventListener("click", async () => {
    try {
      await api("/api/admin/performance/cache/clear", { method: "POST", body: {} });
      state.notice = "Cache vidé.";
      state.performance = (await api("/api/admin/performance")).performance;
      render();
    } catch (err) {
      state.error = err.message;
      render();
    }
  });

  app.querySelectorAll("[data-filter-scope]").forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const scope = form.dataset.filterScope;
      const data = formDataFrom(form);
      state.filters[scope] = {
        q: data.q || "",
        locale: data.locale || "",
      };
      await loadViewData();
    });
  });

  app.querySelectorAll("[data-visual]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await openVisualEditor(btn.dataset.visual);
      } catch (err) {
        state.error = err.message;
        render();
      }
    });
  });

  app.querySelectorAll("[data-blocks]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await openBlocksEditor(btn.dataset.blocks);
      } catch (err) {
        state.error = err.message;
        render();
      }
    });
  });

  app.querySelectorAll("[data-edit-block]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await openBlockForm(btn.dataset.editBlock);
      } catch (err) {
        state.error = err.message;
        render();
      }
    });
  });

  app.querySelector("[data-new-post]")?.addEventListener("click", () => setView("post-new"));
  app.querySelectorAll("[data-edit-post]").forEach((btn) => {
    btn.addEventListener("click", () => setView("post-edit", { entityId: btn.dataset.editPost }));
  });
  app.querySelector("[data-new-faq]")?.addEventListener("click", () => setView("faq-new"));
  app.querySelectorAll("[data-edit-faq]").forEach((btn) => {
    btn.addEventListener("click", () => setView("faq-edit", { entityId: btn.dataset.editFaq }));
  });
  app.querySelector("[data-new-brand]")?.addEventListener("click", () => setView("brand-new"));
  app.querySelectorAll("[data-edit-brand]").forEach((btn) => {
    btn.addEventListener("click", () => setView("brand-edit", { entityId: btn.dataset.editBrand }));
  });

  app.querySelector("[data-new-user]")?.addEventListener("click", () => {
    state.editingUser = {
      id: null,
      name: "",
      email: "",
      role: "content_editor",
      permissions: (state.userMeta.roles || []).find((r) => r.key === "content_editor")?.permissions || [],
      is_active: true,
    };
    render();
  });
  app.querySelectorAll("[data-edit-user]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.editingUser = { ...(state.users.find((u) => u.id === btn.dataset.editUser) || {}) };
      render();
    });
  });
  app.querySelector("[data-cancel-user]")?.addEventListener("click", () => {
    state.editingUser = null;
    render();
  });
  app.querySelector("[data-delete-user]")?.addEventListener("click", async (event) => {
    const id = event.currentTarget.dataset.deleteUser;
    if (!confirm("Delete this user?")) return;
    try {
      await api(`/api/admin/users/${id}`, { method: "DELETE" });
      state.editingUser = null;
      state.notice = "Utilisateur supprimé.";
      await loadViewData();
    } catch (err) {
      state.error = err.message;
      render();
    }
  });

  const roleSelect = document.getElementById("user-role");
  roleSelect?.addEventListener("change", () => {
    const role = roleSelect.value;
    const preset = (state.userMeta.roles || []).find((r) => r.key === role);
    if (state.editingUser) {
      state.editingUser.role = role;
      state.editingUser.permissions = preset?.permissions || [];
      const box = document.getElementById("perm-box");
      if (box) box.innerHTML = permissionChecks(state.editingUser.permissions, role);
    }
  });

  document.getElementById("user-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    const data = formDataFrom(form);
    const permissions = [...form.querySelectorAll('input[name="perm"]:checked')].map((el) => el.value);
    const body = {
      name: data.name,
      email: data.email,
      role: data.role,
      isActive: data.isActive === "true",
      avatarUrl: data.avatarUrl,
      permissions,
    };
    if (data.password) body.password = data.password;
    try {
      if (state.editingUser?.id) {
        await api(`/api/admin/users/${state.editingUser.id}`, { method: "PATCH", body });
      } else {
        await api("/api/admin/users", { method: "POST", body });
      }
      state.editingUser = null;
      state.notice = "Utilisateur enregistré.";
      await loadViewData();
    } catch (err) {
      state.error = err.message;
      render();
    }
  });
}

function render() {
  if (!state.token) {
    renderLogin();
    return;
  }
  if (state.view === "visual") {
    renderVisual();
    bindShellEvents();
    return;
  }
  if (state.view === "blocks") renderBlocks();
  else if (state.view === "block-edit") renderBlockEdit();
  else if (state.view === "dashboard") renderDashboard();
  else if (state.view === "pages") renderPages();
  else if (state.view === "translations") renderTranslations();
  else if (state.view === "posts") renderPosts();
  else if (["post-edit", "post-new"].includes(state.view)) renderPostDetail();
  else if (state.view === "faqs") renderFaqs();
  else if (["faq-edit", "faq-new"].includes(state.view)) renderFaqDetail();
  else if (state.view === "brands") renderBrands();
  else if (["brand-edit", "brand-new"].includes(state.view)) renderBrandDetail();
  else if (state.view === "reports") renderReports();
  else if (state.view === "profile") renderProfile();
  else if (state.view === "settings") renderSettings();
  bindShellEvents();
}

async function boot() {
  applyTheme(state.theme);
  document.documentElement.lang = state.uiLang;
  if (!state.token) {
    renderLogin();
    return;
  }
  try {
    const me = await api("/api/auth/me");
    state.admin = me.admin;
    window.addEventListener("hashchange", () => {
      if (applyingHash) return;
      applyRoute(parseHash(), { skipHash: true });
    });
    const route = parseHash();
    if (!location.hash || location.hash === "#" || location.hash === "#/") {
      history.replaceState(null, "", "#/dashboard");
      await applyRoute({ view: "dashboard", settingsTab: "general" }, { skipHash: true });
    } else {
      await applyRoute(route, { skipHash: true });
    }
  } catch (err) {
    console.error(err);
    logout();
  }
}

boot().catch((err) => {
  console.error(err);
  state.error = err.message || "Failed to start back office";
  renderLogin();
});
