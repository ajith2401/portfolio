// src/app/blog/TechBlogClient.jsx
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Search } from 'lucide-react';
import { useGetTechBlogsQuery } from '@/services/api';
import { getSafeUrl } from '@/utils/slugGenerator';

const TechBlogCard = ({ post, idx }) => {

  const formatDate = (dateInput) => {
    if (!dateInput) return 'No date available';
    
    try {
      const date = new Date(dateInput);
      if (isNaN(date.getTime())) {
        return 'Invalid date';
      }
      
      return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (error) {
      console.error('Date formatting error:', error);
      return 'Date unavailable';
    }
  };

  return (    
    <Link href={getSafeUrl(post, 'blog')} className="block w-full">
      <article
        key={post._id}
        className="modern-card rounded-xl overflow-hidden group transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1 cursor-pointer"
        >
        {/* Fixed aspect ratio container for image */}
        <div className="relative w-full aspect-[16/9] overflow-hidden">
          <Image
            src={post.images?.medium || '/placeholder.jpg'}
            alt={post.title || 'Blog cover'}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            priority={idx === 0}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {(post.publishedAt || post.createdAt) && (
            <div className="absolute top-4 right-4 bg-card/80 backdrop-blur-sm px-3 py-1 rounded-full">
              <span className="text-sm font-work-sans text-primary">
                {(() => {
                  try {
                    const date = new Date(post.publishedAt || post.createdAt);
                    return isNaN(date.getTime()) ? '—' : date.getFullYear();
                  } catch {
                    return '—';
                  }
                })()}
              </span>
            </div>
          )}
        </div>

        <div className="p-6 space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-1 text-xs font-medium text-white bg-accent-primary rounded-full">
                {post.category}
              </span>
            </div>
            <h2 className="font-work-sans text-lg font-medium text-primary group-hover:text-accent-primary transition-colors">
              {post.title}
            </h2>
            {post.subtitle && (
              <p className="text-secondary text-sm mt-1">{post.subtitle}</p>
            )}
          </div>

          <p className="text-secondary text-sm line-clamp-3">
            {post.subtitle || post.content?.substring(0, 150)}
          </p>

          <div className="mt-4 text-sm text-muted font-work-sans">
            {formatDate(post.publishedAt || post.createdAt)}
          </div>
        </div>
      </article>
    </Link>

  );
};

// The URL's page/category/search arrive as props from the server page, so the first HTML already
// holds the list (reading the URL with the client search-params hook would force a client-only render).
export default function TechBlogClient({
  initialPosts,
  initialTotalPages = 1,
  categories: serverCategories = [],
  initialPageParam = '1',
  initialCategoryParam = '',
  initialSearchParam = '',
}) {
  
  // Get pagination and filter state from URL or use defaults
  const initialPage = Math.max(1, parseInt(initialPageParam || '1', 10) || 1);
  const initialCategory = initialCategoryParam || 'all';
  const initialSearchQuery = initialSearchParam || '';
  
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [activeFilter, setActiveFilter] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearchQuery.trim());

  // Query the API only after typing pauses, not on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 350);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const isDefaultView = currentPage === 1 && activeFilter === 'all' && debouncedSearch === '';
  const useServerList = isDefaultView && initialPosts?.length > 0 && !initialSearchQuery && initialCategory === 'all';

  // `currentData` is the result for exactly these arguments (RTK's `data` keeps the previous filter's result).
  const { currentData: data, isLoading, isFetching } = useGetTechBlogsQuery(
    {
      page: currentPage,
      category: activeFilter === 'all' ? '' : activeFilter,
      search: debouncedSearch
    },
    { skip: useServerList }
  );

  // Update URL when filter or pagination changes
  useEffect(() => {
    const params = new URLSearchParams();
    
    if (currentPage > 1) {
      params.set('page', currentPage.toString());
    }
    
    if (activeFilter !== 'all') {
      params.set('category', activeFilter);
    }
    
    if (debouncedSearch) {
      params.set('search', debouncedSearch);
    }
    
    const newUrl = params.toString() ? `?${params.toString()}` : '/blog';
    
    // Use replaceState to avoid adding browser history entries for pagination changes
    window.history.replaceState({}, '', newUrl);
  }, [currentPage, activeFilter, debouncedSearch]);

  const posts = useServerList ? initialPosts : data?.techBlogs || [];
  const totalPages = useServerList ? Math.max(1, initialTotalPages) : (data?.pagination?.pages || 1);
  const busy = isLoading || isFetching;

  // Chips come from the categories that actually have published posts, so none leads to an empty list.
  const categories = ['all', ...serverCategories.filter((c) => c && c !== 'all').sort()];
  if (activeFilter !== 'all' && !categories.includes(activeFilter)) categories.push(activeFilter);

  // Generate pagination array for rendering
  const generatePaginationArray = () => {
    const delta = 1; // Number of pages to show before and after current page
    const range = [];
    const rangeWithDots = [];

    // Always show first page
    range.push(1);

    for (let i = currentPage - delta; i <= currentPage + delta; i++) {
      if (i > 1 && i < totalPages) {
        range.push(i);
      }
    }

    // Always show last page
    if (totalPages > 1) {
      range.push(totalPages);
    }

    // Add dots and numbers
    let prev = 0;
    for (const i of range) {
      if (prev > 0) {
        if (i - prev === 2) {
          rangeWithDots.push(prev + 1);
        } else if (i - prev !== 1) {
          rangeWithDots.push('...');
        }
      }
      rangeWithDots.push(i);
      prev = i;
    }

    return rangeWithDots;
  };

  // Handle page change
  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Handle category selection
  const handleCategoryChange = (category) => {
    setActiveFilter(category);
    setCurrentPage(1); // Reset to page 1 when category changes
  };

  // Handle search input
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to page 1 when search changes
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <p className="font-work-sans text-sm sm:text-base uppercase tracking-widest text-secondary-600 mb-3">Tech Blog · Ajithkumar R</p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-custom-56 font-dm-sans font-semibold text-foreground mb-3 sm:mb-4 lg:mb-6 px-2 sm:px-4">
            <span className="text-primary-500">React</span>, Next.js &amp; Node.js{' '}
            <span className="text-primary-500">Engineering</span> Articles
          </h1>
          <p className="w-full max-w-[874px] mx-auto px-4 sm:px-6 lg:px-8 
            text-center font-work-sans 
            text-base sm:text-lg lg:text-[22px] 
            leading-[20px] sm:leading-[24px] lg:leading-[26px] 
            font-normal text-secondary-600">
            Deep dives into software development, architecture patterns, and engineering best practices.
            Join me in exploring the ever-evolving world of technology.
          </p>
        </div>
 
        {/* Filters and Search */}
        <div className="max-w-5xl mx-auto mb-12">
          <div className="flex flex-col md:flex-row justify-between gap-6 items-center">
            <div className="flex gap-4 overflow-x-auto pb-2 w-full md:w-auto">
              {categories.map(category => (
                <button
                  type="button"
                  key={category}
                  aria-pressed={activeFilter === category}
                  onClick={() => handleCategoryChange(category)}
                  className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm transition-all font-work-sans
                    ${activeFilter === category
                      ? 'modern-btn'
                      : 'bg-tertiary text-secondary hover:bg-card border border-primary'
                    }`}
                >
                  {category === 'all' ? 'All' : category.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-64">
              <Search className="pointer-events-none absolute z-10 left-3 top-1/2 transform -translate-y-1/2 text-muted w-4 h-4" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search posts"
                placeholder="Search posts…"
                value={searchQuery}
                onChange={handleSearchChange}
                className="modern-input w-full !pl-10 !pr-4 !py-2 rounded-xl text-sm"
              />
            </div>
          </div>
        </div>

        {/* Grid of Posts */}
        {busy && posts.length === 0 ? (
          <div className="flex justify-center items-center py-20" role="status" aria-label="Loading posts">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-foreground">
            {posts.map((post, idx) => (
              <TechBlogCard key={post._id} post={post} idx={idx} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!busy && posts.length === 0 && (
          <div className="text-center py-16">
            <h2 className="text-xl font-semibold mb-2">No posts found</h2>
            <p className="text-gray-600">
              Try adjusting your search or filter to find what you&apos;re looking for.
            </p>
          </div>
        )}
        
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center mt-8 md:mt-12">
            <div className="flex items-center gap-1 sm:gap-2 px-2 py-1 rounded-lg bg-background">
              {/* Previous Button */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 sm:p-2 rounded-xl border border-primary disabled:opacity-50 disabled:cursor-not-allowed text-primary hover:bg-tertiary transition-colors"
                aria-label="Previous page"
              >
                <span className="text-sm sm:text-base">←</span>
              </button>

              {/* Page Numbers */}
              <div className="flex items-center gap-1 sm:gap-2">
                {generatePaginationArray().map((page, index) => (
                  <button
                    key={index}
                    onClick={() => typeof page === 'number' && handlePageChange(page)}
                    disabled={typeof page !== 'number'}
                    className={`min-w-[32px] sm:min-w-[36px] h-8 sm:h-9 flex items-center justify-center rounded-xl text-sm sm:text-base transition-colors ${
                      currentPage === page
                        ? 'bg-accent text-white'
                        : typeof page === 'number'
                        ? 'text-primary hover:bg-tertiary'
                        : 'text-muted cursor-default'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              {/* Next Button */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-1.5 sm:p-2 rounded-xl border border-primary disabled:opacity-50 disabled:cursor-not-allowed text-primary hover:bg-tertiary transition-colors"
                aria-label="Next page"
              >
                <span className="text-sm sm:text-base">→</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}