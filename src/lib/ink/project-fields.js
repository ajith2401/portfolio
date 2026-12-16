// Projects in the database come in two shapes: newer documents use `links.{live,github,demo}` and
// `stack`, older ones (and the list API's projection) use top-level `liveUrl` / `github` / `demoUrl`
// and `technologies` (strings or `{ name }` objects). Read both so cards and detail pages show them.

const str = (v) => (typeof v === "string" ? v.trim() : "");

export function projectLinks(p = {}) {
  const l = p.links || {};
  return {
    live: str(l.live) || str(p.liveUrl),
    github: str(l.github) || str(p.githubUrl) || str(p.github),
    demo: str(l.demo) || str(p.demoUrl),
  };
}

export function projectStack(p = {}, max = Infinity) {
  const raw = Array.isArray(p.stack) && p.stack.length ? p.stack : p.technologies || [];
  const names = raw
    .map((t) => (typeof t === "string" ? t : t && typeof t.name === "string" ? t.name : ""))
    .map((t) => t.trim())
    .filter(Boolean);
  return [...new Set(names)].slice(0, max);
}
