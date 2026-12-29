// src/app/photography/page.js
'use client';
import InkPageHeader from '@/components/ink/InkPageHeader';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useGetPhotoServicesQuery } from '@/services/api';

// Components for the page
const PhotoServiceCard = ({ service }) => {
  return (
    <div className="bg-[var(--bg-secondary)] shadow-none border border-border-color rounded-lg overflow-hidden transition-transform hover:shadow-lg hover:-translate-y-1">
      <div className="relative h-48 w-full">
        {service.images?.thumbnail ? (
          <Image 
            src={service.images.thumbnail} 
            alt={service.name}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full bg-[var(--bg-tertiary)] flex items-center justify-center">
            <span className="text-[var(--text-muted)]">No image</span>
          </div>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="text-lg font-semibold">{service.name}</h3>
        <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-2">{service.description}</p>
        
        <div className="mt-2 flex items-baseline gap-2">
          {service.discountPrice ? (
            <>
              <span className="text-xl font-bold text-primary">₹{service.discountPrice}</span>
              <span className="text-sm text-[var(--text-secondary)] line-through">₹{service.price}</span>
            </>
          ) : (
            <span className="text-xl font-bold text-primary">₹{service.price}</span>
          )}
        </div>
        
        <div className="mt-3 flex flex-wrap gap-1">
          {service.features && service.features.slice(0, 3).map((feature, idx) => (
            <span key={idx} className="inline-block bg-[var(--bg-tertiary)] px-2 py-1 text-xs rounded">
              {feature}
            </span>
          ))}
          {service.features && service.features.length > 3 && 
            <span className="inline-block px-2 py-1 text-xs">+{service.features.length - 3} more</span>
          }
        </div>
        
        <div className="mt-4 flex justify-between items-center">
          <span className="text-sm text-[var(--text-secondary)]">{service.duration}</span>
          <Link 
            href={`/photography/${service.slug}`}
            className="inline-flex items-center px-3 py-2 text-sm font-medium text-[var(--bg-primary)] bg-[var(--text-primary)] rounded-md hover:bg-[var(--text-primary)]"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

const CategoryFilter = ({ categories, activeCategory, onChange }) => {
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      <button
        type="button"
        onClick={() => onChange('all')}
        aria-pressed={activeCategory === 'all'}
        className="ink-chip"
      >
        All Services
      </button>
      
      {categories.map(category => (
        <button
          key={category}
          type="button"
          onClick={() => onChange(category)}
          aria-pressed={activeCategory === category}
          className="ink-chip"
        >
          {category.charAt(0).toUpperCase() + category.slice(1)}
        </button>
      ))}
    </div>
  );
};

// Loading component
const LoadingServices = () => (
  <div className="flex justify-center items-center py-20">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--text-primary)]"></div>
  </div>
);

// Main content component that uses search params
const PhotographyContent = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const searchParams = useSearchParams();

  // Get category from URL if present
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setActiveCategory(categoryParam);
    }
  }, [searchParams]);

  // RTK Query hook to fetch photography services
  const { data, error, isLoading } = useGetPhotoServicesQuery({ 
    category: activeCategory !== 'all' ? activeCategory : '' 
  });

  const services = React.useMemo(() => data?.services || [], [data]);
  
  // Extract unique categories from services - fix for the lint warning
  const categories = React.useMemo(() => {
    if (!services.length) return [];
    return [...new Set(services.map(service => service.category))];
  }, [services]);

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
  };

  return (
    <>
      {/* Category Filter */}
      <CategoryFilter 
        categories={categories} 
        activeCategory={activeCategory} 
        onChange={handleCategoryChange} 
      />
      
      {/* Services Grid */}
      {isLoading ? (
        <LoadingServices />
      ) : error ? (
        <div className="text-center py-10">
          <p className="text-red-500">
            Error loading services: {
              typeof error === 'object' && error !== null
                ? ('message' in error
                    ? error.message
                    : ('status' in error && error.status)
                      ? `Status: ${error.status}`
                      : 'Something went wrong')
                : 'Something went wrong'
            }
          </p>
        </div>
      ) : services.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map(service => (
            <PhotoServiceCard key={service._id} service={service} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
          <p className="text-[var(--text-secondary)]">No services found in this category.</p>
        </div>
      )}
    </>
  );
};

export default function PhotographyPage() {
  return (
    <div className="pb-10">
      <InkPageHeader
        section="Services"
        title="Photography services"
        lede="Professional photography services for all occasions - weddings, portraits, and more. Capture your special moments with high-quality photography."
      />
      <div className="ink-wrap">
      
      <Suspense fallback={<LoadingServices />}>
        <PhotographyContent />
      </Suspense>
      </div>
    </div>
  );
}