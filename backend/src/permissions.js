export const PERMISSIONS = [
  { key: "pages.view", label: "Voir les pages", group: "Pages" },
  { key: "pages.edit", label: "Modifier les pages", group: "Pages" },
  { key: "pages.visual", label: "Édition visuelle", group: "Pages" },
  { key: "pages.blocks", label: "Édition par blocs", group: "Pages" },
  { key: "posts.view", label: "Voir les posts", group: "Posts" },
  { key: "posts.create", label: "Créer des posts", group: "Posts" },
  { key: "posts.edit", label: "Modifier les posts", group: "Posts" },
  { key: "posts.delete", label: "Supprimer les posts", group: "Posts" },
  { key: "faqs.view", label: "Voir les FAQs", group: "FAQs" },
  { key: "faqs.create", label: "Créer des FAQs", group: "FAQs" },
  { key: "faqs.edit", label: "Modifier les FAQs", group: "FAQs" },
  { key: "faqs.delete", label: "Supprimer les FAQs", group: "FAQs" },
  { key: "brands.view", label: "Voir les marques", group: "Brands" },
  { key: "brands.create", label: "Créer des marques", group: "Brands" },
  { key: "brands.edit", label: "Modifier les marques", group: "Brands" },
  { key: "brands.delete", label: "Supprimer les marques", group: "Brands" },
  { key: "media.manage", label: "Gérer les médias", group: "Media" },
  { key: "settings.view", label: "Voir les réglages", group: "Settings" },
  { key: "settings.edit", label: "Modifier les réglages", group: "Settings" },
  { key: "performance.view", label: "Voir la performance", group: "Performance" },
  { key: "performance.cache", label: "Vider le cache", group: "Performance" },
  { key: "users.view", label: "Voir les utilisateurs", group: "Users" },
  { key: "users.manage", label: "Gérer utilisateurs & permissions", group: "Users" },
  { key: "reports.view", label: "Voir les rapports techniques", group: "Reports" },
];

export const ALL_PERMISSION_KEYS = PERMISSIONS.map((p) => p.key);

export const ROLE_PRESETS = {
  admin: {
    label: "Admin",
    permissions: ALL_PERMISSION_KEYS,
  },
  editor: {
    label: "Editor",
    permissions: ALL_PERMISSION_KEYS.filter(
      (k) => !k.startsWith("users.") && k !== "settings.edit" && k !== "performance.cache",
    ),
  },
  content_editor: {
    label: "Content editor",
    permissions: [
      "pages.view",
      "pages.edit",
      "pages.visual",
      "pages.blocks",
      "posts.view",
      "posts.create",
      "posts.edit",
      "faqs.view",
      "faqs.create",
      "faqs.edit",
      "brands.view",
      "brands.edit",
      "media.manage",
    ],
  },
  viewer: {
    label: "Viewer",
    permissions: [
      "pages.view",
      "posts.view",
      "faqs.view",
      "brands.view",
      "settings.view",
      "performance.view",
      "reports.view",
    ],
  },
};

export function normalizePermissions(role, permissions) {
  if (role === "admin") return [...ALL_PERMISSION_KEYS];
  if (Array.isArray(permissions) && permissions.length) {
    return permissions.filter((k) => ALL_PERMISSION_KEYS.includes(k));
  }
  return ROLE_PRESETS[role]?.permissions || ROLE_PRESETS.viewer.permissions;
}

export function hasPermission(admin, key) {
  if (!admin) return false;
  if (admin.role === "admin") return true;
  const list = Array.isArray(admin.permissions) ? admin.permissions : [];
  return list.includes(key);
}
