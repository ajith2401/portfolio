// Pure sitemap entry builders. Published-only filtering happens in the query; these helpers
// additionally refuse drafts, archived records, seo.robots.index === false, missing/ObjectId slugs, and bad titles.
import { looksLikeObjectId, encodeSlugForUrl, writingPath, DEFAULT_SITE } from '../content-contract/index.js';
import { isBookPublic } from '../content-contract/book-visibility.js';

const toDate = (v) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

const isIndexableSeo = (doc) => doc?.seo?.robots?.index !== false;

const maxDate = (items) => {
  let latest = null;
  for (const item of items || []) {
    const d = toDate(item?.updatedAt) || toDate(item?.publishedAt) || toDate(item?.createdAt);
    if (d && (!latest || d > latest)) latest = d;
  }
  return latest;
};

export function writingSitemapEntry(w, site = DEFAULT_SITE) {
  if (!w || w.status === 'draft' || w.status === 'archived') return null;
  if (w.seo?.robots?.index === false) return null; // noindex pages never go in the sitemap
  const slug = typeof w.slug === 'string' ? w.slug.trim() : '';
  if (!slug || looksLikeObjectId(slug)) return null;
  if (typeof w.title !== 'string' || !w.title.trim()) return null;
  const entry = {
    url: `${site.siteUrl}${writingPath(slug, site.section)}`,
    lastModified: toDate(w.updatedAt) || toDate(w.publishedAt) || toDate(w.createdAt) || undefined,
    changeFrequency: 'monthly',
    priority: 0.8,
  };
  if (w.images?.large && /^https?:\/\//.test(w.images.large)) entry.images = [w.images.large];
  return entry;
}

export function blogSitemapEntry(blog, site = DEFAULT_SITE) {
  if (!blog || blog.status !== 'published') return null;
  if (!isIndexableSeo(blog)) return null;
  const slug = typeof blog.slug === 'string' ? blog.slug.trim() : '';
  if (!slug || looksLikeObjectId(slug)) return null;
  if (typeof blog.title !== 'string' || !blog.title.trim()) return null;
  const entry = {
    url: `${site.siteUrl}/blog/${encodeSlugForUrl(slug)}`,
    lastModified: toDate(blog.updatedAt) || toDate(blog.publishedAt) || toDate(blog.createdAt) || undefined,
    changeFrequency: 'weekly',
    priority: 0.8,
  };
  const img = blog.images?.large || blog.images?.medium;
  if (img && /^https?:\/\//.test(img)) entry.images = [img];
  return entry;
}

export function projectSitemapEntry(project, site = DEFAULT_SITE) {
  if (!project || project.status !== 'published') return null;
  if (!isIndexableSeo(project)) return null;
  const slug = typeof project.slug === 'string' ? project.slug.trim() : '';
  if (!slug || looksLikeObjectId(slug)) return null;
  if (typeof project.title !== 'string' || !project.title.trim()) return null;
  const entry = {
    url: `${site.siteUrl}/devfolio/${encodeSlugForUrl(slug)}`,
    lastModified: toDate(project.updatedAt) || toDate(project.publishedAt) || toDate(project.createdAt) || undefined,
    changeFrequency: 'monthly',
    priority: 0.75,
  };
  const img = project.images?.featured || project.images?.large || project.images?.medium;
  if (img && /^https?:\/\//.test(img)) entry.images = [img];
  return entry;
}

export function bookSitemapEntry(book, site = DEFAULT_SITE) {
  if (!isBookPublic(book)) return null;
  if (!isIndexableSeo(book)) return null;
  const slug = typeof book.slug === 'string' ? book.slug.trim() : '';
  if (!slug || looksLikeObjectId(slug)) return null;
  if (typeof book.title !== 'string' || !book.title.trim()) return null;
  const entry = {
    url: `${site.siteUrl}/spotlight/${encodeSlugForUrl(slug)}`,
    lastModified: toDate(book.updatedAt) || toDate(book.createdAt) || undefined,
    changeFrequency: 'yearly',
    priority: 0.9,
  };
  if (book.coverImage) {
    const img = book.coverImage.startsWith('http')
      ? book.coverImage
      : `${site.siteUrl}/images/books/${book.coverImage}`;
    entry.images = [img];
  }
  return entry;
}

export function buildSitemapEntries({ techBlogs = [], writings = [], projects = [], books = [] }, site = DEFAULT_SITE) {
  const baseUrl = site.siteUrl;
  const latestWriting = maxDate(writings);
  const latestBook = maxDate(books);
  const latestBlog = maxDate(techBlogs);
  const latestProject = maxDate(projects);
  const latestAny = [latestWriting, latestBook, latestBlog, latestProject]
    .filter(Boolean)
    .sort((a, b) => b - a)[0];

  const staticPages = [
    { url: baseUrl, ...(latestAny ? { lastModified: latestAny } : {}), changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/writer`, ...(latestWriting ? { lastModified: latestWriting } : {}), changeFrequency: 'weekly', priority: 0.98 },
    { url: `${baseUrl}/screenwriter`, changeFrequency: 'monthly', priority: 0.96 },
    { url: `${baseUrl}/filmmaker`, changeFrequency: 'monthly', priority: 0.96 },
    { url: `${baseUrl}/books`, ...(latestBook ? { lastModified: latestBook } : {}), changeFrequency: 'monthly', priority: 0.95 },
    { url: `${baseUrl}/about`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/quill`, ...(latestWriting ? { lastModified: latestWriting } : {}), changeFrequency: 'daily', priority: 0.95 },
    { url: `${baseUrl}/spotlight`, ...(latestBook ? { lastModified: latestBook } : {}), changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/devfolio`, ...(latestProject ? { lastModified: latestProject } : {}), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/blog`, ...(latestBlog ? { lastModified: latestBlog } : {}), changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/photography`, changeFrequency: 'monthly', priority: 0.75 },
  ];

  const writingRoutes = writings.map((w) => writingSitemapEntry(w, site)).filter(Boolean);
  const bookRoutes = books.map((b) => bookSitemapEntry(b, site)).filter(Boolean);
  const techBlogRoutes = techBlogs.map((b) => blogSitemapEntry(b, site)).filter(Boolean);
  const projectRoutes = projects.map((p) => projectSitemapEntry(p, site)).filter(Boolean);

  const additionalPages = [
    { url: `${baseUrl}/privacy-policy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/terms-conditions`, changeFrequency: 'yearly', priority: 0.3 },
  ];

  // Deduplicate by URL while preserving priority order.
  const seen = new Set();
  const combined = [
    ...staticPages,
    ...writingRoutes,
    ...bookRoutes,
    ...techBlogRoutes,
    ...projectRoutes,
    ...additionalPages,
  ];
  return combined.filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
