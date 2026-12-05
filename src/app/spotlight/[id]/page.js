// src/app/spotlight/[id]/page.js
import { Book } from '@/models';
import BookDetailClient from './BookDetailClient.jsx';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';
import { resolveBookRoute } from '@/lib/public/book-routing.js';
import connectDB from '@/lib/db';
import { encodeSlugForUrl } from '@/lib/content-contract/slug.js';
import { safeJsonLd, buildBreadcrumbJsonLd } from '@/lib/content-contract/structured-data.js';

import { withBookVisibility } from '@/lib/content-contract/book-visibility.js';
// Drafts and archived books are never public (legacy docs without a status stay visible).
// One shared rule (content-contract/book-visibility.js).

const lookup = cache(async (param) => {
  await connectDB();
  return resolveBookRoute(param, {
    byId: (id) => Book.findOne(withBookVisibility({ _id: id })).lean(),
    bySlug: (slug) => Book.findOne(withBookVisibility({ slug })).lean(),
    byHistory: (slug) => Book.findOne(withBookVisibility({ 'slugHistory.slug': slug })).select('slug').lean(),
  });
});

// Helper to safely convert any date-like value to ISO string
function safeDate(val) {
  if (!val) return null;
  if (val instanceof Date) return val.toISOString();
  const d = new Date(val);
  return isNaN(d) ? null : d.toISOString();
}

export async function generateMetadata(props) {
  const params = await props.params;
  try {
    const route = await lookup(params.id);
    if (route.action === 'redirect') return { robots: { index: false, follow: false } };
    const book = route.action === 'render' ? route.book : null;
    
    if (!book) return { title: 'Book Not Found', robots: { index: false, follow: false } };
    
    // Clean up the text for description
    const cleanDescription = (text) => {
      if (!text) return '';
      return text.substring(0, 160).replace(/\n/g, ' ').trim();
    };
    
    const description = cleanDescription(book.description);
    const canonicalSlug = book.slug ? encodeSlugForUrl(book.slug) : String(book._id);
    const canonicalUrl = `https://www.ajithkumarr.com/spotlight/${canonicalSlug}`;
    const isObjectIdAccess = route.via === 'objectId';
    
    // Safely handle dates
    let publishDate;
    try {
      if (book.publishYear instanceof Date) {
        publishDate = new Date(book.publishYear.getFullYear(), 0).toISOString();
      } else if (typeof book.publishYear === 'number' && !isNaN(book.publishYear)) {
        publishDate = new Date(book.publishYear, 0).toISOString();
      } else if (typeof book.publishYear === 'string' && !isNaN(Number(book.publishYear))) {
        publishDate = new Date(Number(book.publishYear), 0).toISOString();
      } else if (book.createdAt) {
        publishDate = safeDate(book.createdAt);
      } else {
        publishDate = new Date().toISOString();
      }
    } catch (error) {
      console.error("Date conversion error in metadata:", error);
      publishDate = new Date().toISOString();
    }
    
    return {
      title: `${book.title} - Tamil Poetry Book`,
      description: description,
      keywords: [
        'tamil poetry', 
        'tamil literature', 
        book.title, 
        'Ajithkumar R', 
        book.publisher, 
        'tamil poems', 
        'poetry collection'
      ].filter(Boolean),
      authors: [{ name: 'Ajithkumar R' }],
      category: 'Poetry',
      robots: isObjectIdAccess ? { index: false, follow: false } : { index: true, follow: true },
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title: book.title,
        description: description,
        url: canonicalUrl,
        type: 'book',
        publishedTime: publishDate,
        authors: ['Ajithkumar R'],
        images: [
          {
            url: book.coverImage || 'https://www.ajithkumarr.com/opengraph-image.jpg',
            width: 1200,
            height: 630,
            alt: book.title,
          },
        ],
        locale: 'ta_IN',
        siteName: 'Ajithkumar R'
      },
      twitter: {
        card: 'summary_large_image',
        title: book.title,
        description: description,
        images: [book.coverImage || 'https://www.ajithkumarr.com/twitter-image.jpg'],
      },
    };
  } catch (error) {
    console.error("Error generating metadata:", error);
    return { title: 'Book Details', robots: { index: false, follow: false } };
  }
}

export default async function BookDetailPage(props) {
  const params = await props.params;
  const { id } = params;
  const route = await lookup(id);
  if (route.action === 'redirect') permanentRedirect(route.to);
  if (route.action !== 'render') return notFound();
  const book = route.book;

  // Create a safe object for serialization - with explicit mapping of all nested objects
  const safeBook = {
    _id: book._id.toString(),
    slug: book.slug || '',
    title: book.title || '',
    description: book.description || '',
    publisher: book.publisher || '',
    publishYear: book.publishYear || null,
    isbn: book.isbn || '',
    language: book.language || '',
    pageCount: book.pageCount || 0,
    coverImage: book.coverImage || '',
    price: book.price || 0,
    featured: book.featured || false,
    purchaseLinks: book.purchaseLinks ? {
      amazon: book.purchaseLinks.amazon || '',
      flipkart: book.purchaseLinks.flipkart || '',
      other: book.purchaseLinks.other || ''
    } : {},
    poems: Array.isArray(book.poems) ? book.poems.map(poem => ({
      title: poem.title || '',
      content: poem.content || '',
      translation: poem.translation || '',
      pageNumber: poem.pageNumber || 0,
      tags: Array.isArray(poem.tags) ? [...poem.tags] : []
    })) : [],
    reviews: Array.isArray(book.reviews) ? book.reviews.map(review => ({
      name: review.name || '',
      rating: review.rating || 0,
      comment: review.comment || '',
      date: review.date ? safeDate(review.date) : ''
    })) : [],
    createdAt: safeDate(book.createdAt),
    updatedAt: safeDate(book.updatedAt)
  };

  // Find related books (same publisher or similar year)
  const relatedBooks = await Book.find(withBookVisibility({
    _id: { $ne: book._id },
    $or: [
      { publisher: book.publisher },
      { publishYear: { $gte: (book.publishYear || 2000) - 2, $lte: (book.publishYear || 2000) + 2 } }
    ]
  })).limit(3).lean();

  // Explicitly map related books to safe objects
  const safeRelatedBooks = relatedBooks.map(relatedBook => ({
    _id: relatedBook._id.toString(),
    slug: relatedBook.slug || '',
    title: relatedBook.title || '',
    coverImage: relatedBook.coverImage || '',
    publisher: relatedBook.publisher || '',
    publishYear: relatedBook.publishYear || null,
    price: relatedBook.price || 0
  }));

  const canonicalSlug = safeBook.slug ? encodeSlugForUrl(safeBook.slug) : safeBook._id;
  const canonicalUrl = `https://www.ajithkumarr.com/spotlight/${canonicalSlug}`;
  const bookLd = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    '@id': `${canonicalUrl}#book`,
    name: safeBook.title,
    url: canonicalUrl,
    mainEntityOfPage: canonicalUrl,
    inLanguage: safeBook.language === 'English' ? 'en' : 'ta',
    bookFormat: 'https://schema.org/Paperback',
    author: {
      '@type': 'Person',
      '@id': 'https://www.ajithkumarr.com/#ajithkumar',
      name: 'Ajithkumar R',
    },
    ...(safeBook.publisher ? { publisher: { '@type': 'Organization', name: safeBook.publisher } } : {}),
    ...(safeBook.publishYear ? { datePublished: String(safeBook.publishYear) } : {}),
    ...(safeBook.coverImage ? { image: safeBook.coverImage } : {}),
    ...(safeBook.description ? { description: safeBook.description.slice(0, 500).replace(/[\r\n]+/g, ' ').trim() } : {}),
    ...(safeBook.isbn ? { isbn: safeBook.isbn } : {}),
    ...(safeBook.pageCount ? { numberOfPages: safeBook.pageCount } : {}),
  };
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: 'https://www.ajithkumarr.com' },
    { name: 'Books', url: 'https://www.ajithkumarr.com/books' },
    { name: safeBook.title, url: canonicalUrl },
  ]);

  // Pass the safely serialized data to the client component
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(bookLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbLd) }} />
      <BookDetailClient 
        book={safeBook} 
        relatedBooks={safeRelatedBooks} 
      />
    </>
  );
}