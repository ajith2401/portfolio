// External links typed into the CMS (project GitHub/live/demo URLs) are rendered only when they are
// plain http(s) URLs, so a stored "javascript:" or "data:" value can never become a clickable link.
export function safeExternalHref(value) {
  if (typeof value !== 'string') return null;
  const v = value.trim();
  if (!v) return null;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
}
