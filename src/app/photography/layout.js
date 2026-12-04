// The photography pages are client components, so their metadata lives here.
// Without it they inherit the homepage canonical from the root layout.
export const metadata = {
  title: 'Photography Services',
  description: 'Professional photography services for portraits, events, and weddings by Ajithkumar R.',
  alternates: { canonical: 'https://www.ajithkumarr.com/photography' },
};

export default function PhotographyLayout({ children }) {
  return children;
}
