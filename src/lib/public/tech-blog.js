// Public tech-blog shape. Never expose the author's or reviewers' email addresses.
//
// TechBlog stores `author` as an embedded { name, email } object and `ratings` as
// [{ name, email, rating, createdAt }]. Pages and APIs only need the author's name and the
// public parts of each rating (shown as comments in structured data); emails are dropped here.

const toIso = (d) => (d instanceof Date ? d.toISOString() : (d ?? null));

/** Strip private fields from a (lean or hydrated) TechBlog document. */
export function toPublicTechBlog(doc) {
  if (!doc) return doc;
  const src = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const { __v, ratings, author, ...rest } = src;
  const out = { ...rest };
  if (out._id != null) out._id = String(out._id);
  if (author && typeof author === "object")
    out.author = { name: author.name ?? null };
  if (Array.isArray(ratings))
    out.ratings = ratings.map((r) => ({
      name: r?.name ?? null,
      rating: r?.rating ?? null,
      comment: r?.comment ?? null,
      createdAt: toIso(r?.createdAt),
    }));
  for (const k of ["createdAt", "updatedAt", "publishedAt", "lastModified"]) {
    if (k in out) out[k] = toIso(out[k]);
  }
  return out;
}

/** Mongo projection for lists: the author's name only, never their email. */
export const PUBLIC_AUTHOR_FIELD = "author.name";
