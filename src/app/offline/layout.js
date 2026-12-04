// Offline fallback: never indexed. Without this the page inherits the homepage canonical.
export const metadata = {
  title: 'Offline',
  robots: { index: false, follow: false },
};

export default function OfflineLayout({ children }) {
  return children;
}
