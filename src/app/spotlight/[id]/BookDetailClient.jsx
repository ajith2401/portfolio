'use client';
// src/app/spotlight/[id]/BookDetailClient.jsx

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { frontCover } from '@/lib/ink/book-cover';
import { ExternalLink, ArrowLeft, Star } from 'lucide-react';
import { useGetBookByIdQuery } from '@/services/api';
import DecorativeLine from '@/components/ui/DecorativeLine';
import ShareButtons from '@/components/layout/ShareButtons';
import { getSafeUrl } from '@/utils/slugGenerator';

// Markdown Renderer Component
import MarkdownRenderer from '@/components/MarkdownRenderer';

// Function to format date 
const formatDate = (dateString) => { 
  if (!dateString) return '';
  
  try {
    return new Date(dateString).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }); 
  } catch (error) {
    console.error('Error formatting date:', error);
    return '';
  }
};

export default function BookDetailClient({ book: initialBook, relatedBooks = [] }) {
  const [activeTab, setActiveTab] = useState('description');
  const [isMounted, setIsMounted] = useState(false);
  
  // Mount check to ensure we're running in the browser
  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  // Use RTK Query to fetch book details (will use initialBook if available)
  const { data: book = initialBook, isLoading } = useGetBookByIdQuery(initialBook?._id, {
    // Skip the query if we already have initial book data
    skip: !!initialBook
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  // Ensure book data is valid
  if (!book) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold text-foreground mb-4">Book Not Found</h1>
        <Link href="/spotlight" className="text-primary-600 hover:underline">
          Back to Books
        </Link>
      </div>
    );
  }

  // Format purchase links for display
  const purchaseLinks = [];
  if (book.purchaseLinks) {
    if (book.purchaseLinks.amazon) {
      purchaseLinks.push({ name: 'Amazon', url: book.purchaseLinks.amazon });
    }
    if (book.purchaseLinks.flipkart) {
      purchaseLinks.push({ name: 'Flipkart', url: book.purchaseLinks.flipkart });
    }
    if (book.purchaseLinks.other) {
      purchaseLinks.push({ name: 'Buy Online', url: book.purchaseLinks.other });
    }
  }

  // Ensure related books array is safe
  const safeRelatedBooks = Array.isArray(relatedBooks) ? relatedBooks : [];

  return (
    <div className="min-h-screen text-foreground">
      <div className="ink-wrap">
        {/* Back Button */}
        <div className="py-4 sm:py-6 md:py-8">
          <Link href="/spotlight" className="ink-back">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Books
          </Link>
        </div>
        
{/* Book Header */}
        <header className="ink-dh">
          <div className="ink-dh-text">
            <p className="ink-dh-meta">
              {book.publisher && <span lang="ta">{book.publisher}</span>}
              {book.publishYear && <span>{book.publishYear}</span>}
              {book.pageCount ? <span>{book.pageCount} pages</span> : null}
            </p>
            <h1 lang="ta" className="ink-dh-title">{book.title || 'Untitled Book'}</h1>
            {book.price ? <p className="ink-dh-sub">₹{book.price}</p> : null}

            {purchaseLinks.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-3 text-[1rem] font-normal italic text-[var(--text-muted)]">Available at</h2>
                <div className="flex flex-wrap gap-3">
                  {purchaseLinks.map((link, index) => (
                    <a key={index} href={link.url} target="_blank" rel="noopener noreferrer" className="ink-btn">
                      {link.name}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="ink-dh-share">
              <ShareButtons />
            </div>
          </div>
          <div className="ink-dh-media">
            <div className="relative mx-auto aspect-[2/3] w-full max-w-[20rem] bg-[var(--bg-tertiary)] shadow-[0_1px_0_var(--border-color),0_24px_40px_-20px_var(--shadow-strong)]">
              <Image
                src={frontCover(book.coverImage) || '/placeholder.jpg'}
                alt={book.title ? `Cover of ${book.title}` : 'Book cover'}
                fill
                sizes="(max-width: 1024px) 80vw, 320px"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </header>

        {/* Decorative Line */}
        <div className="w-full mx-auto md:mt-8 mb-8 sm:mb-12 md:mb-16">
          <DecorativeLine />
        </div>
        
        {/* Content Tabs */}
        <div className="w-full mb-16 relative">
          <div className="border-b border-border-color mb-8">
            <div className="flex overflow-x-auto">
              <button
                className={`py-4 px-6 font-medium text-sm border-b-2 whitespace-nowrap ${
                  activeTab === 'description'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-secondary-500 hover:text-secondary-700'
                }`}
                onClick={() => setActiveTab('description')}
              >
                Description
              </button>
              {book.poems && book.poems.length > 0 && (
                <button
                  className={`py-4 px-6 font-medium text-sm border-b-2 whitespace-nowrap ${
                    activeTab === 'poems'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-secondary-500 hover:text-secondary-700'
                  }`}
                  onClick={() => setActiveTab('poems')}
                >
                  Sample Poems
                </button>
              )}
              {book.reviews && book.reviews.length > 0 && (
                <button
                  className={`py-4 px-6 font-medium text-sm border-b-2 whitespace-nowrap ${
                    activeTab === 'reviews'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-secondary-500 hover:text-secondary-700'
                  }`}
                  onClick={() => setActiveTab('reviews')}
                >
                  Reviews
                </button>
              )}
            </div>
          </div>
          
          {/* Tab Content */}
          <div className="clean-container p-6 sm:p-8 rounded-lg">
            {activeTab === 'description' && (
              <div>
                <h2 className="text-2xl font-bold mb-6">About the Book</h2>
                {book.description ? (
                  <div className="prose max-w-none">
                    <MarkdownRenderer content={book.description} />
                  </div>
                ) : (
                  <p className="text-secondary-600">No description available.</p>
                )}
              </div>
            )}
            
            {activeTab === 'poems' && book.poems && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Sample Poems</h2>
                {book.poems.length > 0 ? (
                  <div className="space-y-8">
                    {book.poems.map((poem, index) => (
                      <div key={index} className="border-b border-border-color pb-8 last:border-b-0">
                        <h3 className="text-xl font-semibold text-primary-600 mb-4">{poem.title || 'Untitled Poem'}</h3>
                        <div className="prose max-w-none">
                          <MarkdownRenderer content={poem.content} />
                        </div>
                        {poem.translation && (
                          <div className="mt-4 pt-4 border-t border-border-color">
                            <h4 className="text-sm font-medium text-secondary-600 mb-2">Translation</h4>
                            <p className="text-secondary-700 italic">{poem.translation}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-secondary-600">No sample poems available.</p>
                )}
              </div>
            )}
            
            {activeTab === 'reviews' && book.reviews && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Reviews</h2>
                {book.reviews.length > 0 ? (
                  <div className="space-y-6">
                    {book.reviews.map((review, index) => (
                      <div key={index} className="border-b border-border-color pb-6 last:border-b-0">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{review.name || 'Anonymous'}</h3>
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating 
                                    ? 'text-yellow-500 fill-yellow-500' 
                                    : 'text-[var(--text-muted)]'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-secondary-600">{review.comment || 'No comment'}</p>
                        {review.date && (
                          <p className="text-xs text-secondary-500 mt-2">
                            {formatDate(review.date)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-secondary-600">No reviews available.</p>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className="w-full border-b border-border-color my-12 md:my-16" />
        
        {/* Related Books */}
        {safeRelatedBooks.length > 0 && (
          <section className="mb-8 md:mb-16 mt-12">
            <h2 className="ink-section-h">You May Also Like</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {safeRelatedBooks.map((relatedBook) => (
                <Link
                  href={relatedBook.slug ? `/spotlight/${encodeURIComponent(relatedBook.slug)}` : `/spotlight/${relatedBook._id}`}
                  key={relatedBook._id}
                  className="w-full group"
                >
                  <div className="flex flex-col gap-4 sm:gap-6 p-4 rounded-lg transition-all duration-300 ease-in-out 
                    hover:shadow-[var(--card-hover-shadow)] 
                    hover:translate-y-[var(--card-hover-transform)] 
                    hover:bg-[var(--card-hover-bg)]"
                  >
                    {/* Image Container */}
                    <div className="relative h-[400px] rounded-lg overflow-hidden">
                      <Image
                        src={frontCover(relatedBook.coverImage) || '/placeholder.jpg'}
                        alt={relatedBook.title || 'Book cover'}
                        fill
                        className="object-contain"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        onError={(e) => {
                          console.error(`Failed to load image: ${relatedBook.coverImage}`);
                          e.target.src = '/placeholder.jpg';
                        }}
                      />
                    </div>

                    <h3 className="font-work-sans text-base sm:text-lg font-medium leading-tight sm:leading-[21px] transition-colors duration-300 group-hover:text-primary-500">
                      {relatedBook.title || 'Untitled Book'}
                    </h3>
                  
                    <div className="flex justify-between items-center mt-auto">
                      <span className="font-work-sans text-sm text-secondary-600">
                        {relatedBook.publisher || 'Unknown Publisher'}
                      </span>
                      {relatedBook.price ? (
                        <span className="text-primary-600 font-medium text-sm">₹{relatedBook.price}</span>
                      ) : relatedBook.publishYear ? (
                        <span className="text-sm text-[var(--text-muted)]">{relatedBook.publishYear}</span>
                      ) : null}
                    </div>

                    <div className="w-full border-b border-border-color" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}