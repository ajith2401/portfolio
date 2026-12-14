// One source for the "N+ writings" figure shown on Home, Writer and Books.
// Rounded down to the hundred so the copy stays true between revalidations.
export const ARCHIVE_COUNT_FALLBACK = 3700;

export function formatArchiveCount(total) {
  const n = Number.isFinite(total) && total >= 100 ? Math.floor(total / 100) * 100 : ARCHIVE_COUNT_FALLBACK;
  return `${n.toLocaleString('en-US')}+`;
}
