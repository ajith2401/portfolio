// The five original book scans are front-and-back wraparounds; show only the front (right half).
// Matched by public ID so a front-only cover uploaded later through the admin is left untouched.
const WRAPAROUND_IDS = ['syxyyt3giwcoeq5m1wds', 'udbuiab0gb3dpxxcqcpv', 'lvghl4zaseludx7zt5dk', 'qdfklipjfjayf8qmscrr', 'aznatozjb3eaqfavh3nb'];

export function frontCover(url) {
  if (typeof url !== 'string' || !url.includes('res.cloudinary.com/dk5p5vrwa/image/upload/')) return url;
  if (!WRAPAROUND_IDS.some((id) => url.includes(`/${id}.`))) return url;
  if (url.includes('/c_crop,')) return url;
  return url.replace('/image/upload/', '/image/upload/c_crop,g_east,w_0.5,h_1.0/');
}
