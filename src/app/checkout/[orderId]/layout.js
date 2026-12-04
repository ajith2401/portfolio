// Checkout pages are per-order and private: never indexed. Without this they inherit the homepage canonical.
export const metadata = {
  title: 'Checkout',
  robots: { index: false, follow: false },
};

export default function CheckoutLayout({ children }) {
  return children;
}
