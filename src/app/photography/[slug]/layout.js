// Each photography service page is its own canonical URL (the parent layout's would point at /photography).
export async function generateMetadata({ params }) {
  const { slug } = await params;
  return {
    alternates: { canonical: `https://www.ajithkumarr.com/photography/${encodeURIComponent(slug)}` },
  };
}

export default function PhotographyServiceLayout({ children }) {
  return children;
}
