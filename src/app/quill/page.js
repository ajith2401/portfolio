// src/app/quill/page.js - Server Component
import { Suspense } from 'react';
import QuillClientPage from './QuillClientPage';
import { safeJsonLd } from '@/lib/content-contract/structured-data';
import { encodeSlugForUrl } from '@/lib/content-contract/slug';
import { searchTitle } from '@/lib/content-contract/seo';
import { buildCollectionJsonLd } from '@/lib/public/collection-jsonld';
import { listPublishedCards } from '@/lib/public-writings';
import { normalizeWritingCategory, normalizeWritingSort, parseDay, writingSortSpec } from '@/lib/writing-categories';
import SectionBreadcrumb from '@/components/schema/SectionBreadcrumb';

// Metadata must be in a server component, not a client component
export const revalidate = 60;

export const metadata = {
  title: "Tamil Writings, Poems and Stories",
  description: "Read original Tamil poems, short stories, essays and lyrics by Ajithkumar R, author of five published Tamil poetry books.",
  keywords: [
    "Ajithkumar R",
    "Ajithkumar writer", 
    "Tamil poet", 
    "published Tamil author",
    "Tamil poetry books", 
    "Tamil literature", 
    "feminist poetry", 
    "social justice poetry", 
    "contemporary Tamil writer",
    "Indian Tamil poet",
    "Tamil essays"
  ],
  alternates: {
    canonical: "https://www.ajithkumarr.com/quill",
  },
  openGraph: {
    title: "Tamil Writings, Poems and Stories",
    description: "Explore the literary works of Ajithkumar R - published Tamil writer with 5 poetry books exploring themes of feminism, social justice, and human emotions.",
    url: "https://www.ajithkumarr.com/quill",
    type: "website",
    siteName: "Ajithkumar R",
    images: [
      {
        url: "https://www.ajithkumarr.com/opengraph-image.jpg",
        width: 1200,
        height: 630,
        alt: "Ajithkumar R - Tamil Writer & Poet"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Tamil Writings, Poems and Stories",
    description: "Explore the literary works of Ajithkumar R - published Tamil writer with 5 poetry books exploring themes of feminism, social justice, and human emotions.",
    images: ["https://www.ajithkumarr.com/twitter-image.jpg"],
    creator: "@ajithkumarr"
  }
};

// Loading component for Suspense
function QuillLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4 text-primary">Loading Writings...</h2>
        <p className="text-secondary">Please wait while we fetch the content.</p>
      </div>
    </div>
  );
}

// Main QuillPage component (server component)
export default async function QuillPage(props) {
  const searchParams = await props.searchParams;
  let initialWritings = [];
  let initialPagination = {
    total: 0,
    pages: 1,
    current: 1,
    limit: 12
  };

  let initialFilters = { category: null, search: '', sortBy: 'date', startDate: '', endDate: '' };
  let isDefaultView = false;

  try {
    const page = Math.max(1, Math.min(10000, parseInt(searchParams?.page || '1', 10) || 1));
    const limit = 12;
    // Same normalisation as /api/writings so the server-rendered list matches the client filters.
    const category = normalizeWritingCategory(searchParams?.category);
    const search = String(searchParams?.search || '').trim().slice(0, 200);
    const sortBy = normalizeWritingSort(searchParams?.sortBy);
    const from = parseDay(searchParams?.startDate);
    const to = parseDay(searchParams?.endDate, true);
    initialFilters = {
      category,
      search,
      sortBy,
      startDate: from ? String(searchParams.startDate) : '',
      endDate: to ? String(searchParams.endDate) : '',
    };
    const base = { category: category || undefined, search: search || undefined, sort: writingSortSpec(sortBy), from, to, limit };

    let { total, cards } = await listPublishedCards({ ...base, skip: (page - 1) * limit });
    const totalPages = Math.ceil(total / limit) || 1;
    const safePage = Math.min(page, totalPages);
    if (safePage !== page) {
      ({ cards } = await listPublishedCards({ ...base, skip: (safePage - 1) * limit }));
    }

    // Public cards only: no body, ratings or revisions reach the client.
    initialWritings = cards.map((c) => ({
      _id: c.id,
      title: c.title,
      body: c.excerpt || '',
      excerpt: c.excerpt || '',
      category: c.category,
      images: c.images,
      publishedAt: c.publishedAt,
      createdAt: c.publishedAt,
      averageRating: 0,
      totalRatings: 0,
      readTime: c.readTime || null,
      slug: c.slug,
      wordCount: c.wordCount || 0,
      preview: c.preview || null
    }));

    isDefaultView = safePage === 1 && !category && !search && sortBy === 'date' && !from && !to;
    initialPagination = {
      total,
      pages: totalPages,
      current: safePage,
      limit
    };
  } catch (error) {
    console.error('Error prefetching quill writings on server:', error);
  }

  // Only the unfiltered first page gets a list: filtered views (noindex/canonical to /quill) would contradict it.
  const collectionLd = isDefaultView && initialWritings.length
    ? buildCollectionJsonLd({
        path: '/quill',
        name: 'Quill: Tamil poems, stories and essays by Ajithkumar R',
        description: 'Original Tamil poetry, short stories, essays and lyrics by Ajithkumar R.',
        about: { '@type': 'Thing', name: 'Tamil literature' },
        items: initialWritings.filter((w) => w.slug).map((w) => ({ path: `/quill/${encodeSlugForUrl(w.slug)}`, name: searchTitle(w) })),
      })
    : null;

  return (
    <>
    <SectionBreadcrumb path="/quill" name="Quill" />
    {collectionLd && (
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(collectionLd) }} />
    )}
    <Suspense fallback={<QuillLoading />}>
      <QuillClientPage
        initialWritings={initialWritings}
        initialPagination={initialPagination}
        initialFilters={initialFilters}
      />
    </Suspense>
    </>
  );
}
