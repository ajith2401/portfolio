// Writing categories as stored in MongoDB (lowercase, see src/models/writings.model.js enum).
// The UI shows title-cased labels; every filter value sent to the API is the stored value.
export const WRITING_CATEGORIES = [
  { value: "poem", label: "Poem" },
  { value: "short story", label: "Short Story" },
  { value: "article", label: "Article" },
  { value: "letter", label: "Letter" },
  { value: "philosophy", label: "Philosophy" },
  { value: "politics", label: "Politics" },
  { value: "cinema", label: "Cinema" },
  { value: "short writings", label: "Short Writings" },
  { value: "joke", label: "Joke" },
];

const BY_VALUE = new Map(WRITING_CATEGORIES.map((c) => [c.value, c]));

/**
 * Map any user/URL input ("Poem", "short%20story", "All Writings", "") to a stored category value,
 * or null for "all" / unknown values. Unknown values return null so a bad link shows everything
 * instead of an empty page.
 */
export function normalizeWritingCategory(input) {
  if (input == null) return null;
  const v = String(input)
    .trim()
    .toLowerCase()
    .replace(/[-_+]+/g, " ")
    .replace(/\s+/g, " ")
    .slice(0, 60);
  if (!v || v === "all" || v === "all writings") return null;
  return BY_VALUE.has(v) ? v : null;
}

export function writingCategoryLabel(value) {
  const c = BY_VALUE.get(String(value || "").toLowerCase());
  if (c) return c.label;
  return String(value || "").replace(/\b\w/g, (m) => m.toUpperCase());
}

export const WRITING_SORTS = ["date", "oldest", "rating", "title"];

export function normalizeWritingSort(input) {
  return WRITING_SORTS.includes(input) ? input : "date";
}

/** Mongo sort for a public sort key. Published date first, matching the server-rendered list. */
export function writingSortSpec(sortBy) {
  switch (normalizeWritingSort(sortBy)) {
    case "oldest":
      return { publishedAt: 1, createdAt: 1 };
    case "rating":
      return { averageRating: -1, publishedAt: -1 };
    case "title":
      return { title: 1 };
    default:
      return { publishedAt: -1, createdAt: -1 };
  }
}

/** Parse YYYY-MM-DD into a UTC day boundary; returns null for anything invalid. */
export function parseDay(input, endOfDay = false) {
  if (!input || !/^\d{4}-\d{2}-\d{2}$/.test(String(input))) return null;
  const d = new Date(`${input}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}
