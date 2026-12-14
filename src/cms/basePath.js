/** Resolve app-relative assets under Vite `base` (e.g. /oglonuts/ on GitHub Pages). */
export function withBase(path) {
  if (!path || /^https?:\/\//i.test(path)) return path;
  const base = import.meta.env.BASE_URL || "/";
  return `${base}${String(path).replace(/^\//, "")}`;
}

/** Pathname without the Vite `base` prefix, for route/lang checks. */
export function appPathname(pathname = typeof window !== "undefined" ? window.location.pathname : "/") {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
  let path = pathname || "/";
  if (base && (path === base || path.startsWith(`${base}/`))) {
    path = path.slice(base.length) || "/";
  }
  return path;
}
