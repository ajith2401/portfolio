// src/app/blog/[blog_id]/blogPostClient.jsx
'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import SharedContentHeader from '@/components/layout/QuillPageHeader';
import DecorativeLine from '@/components/ui/DecorativeLine';
import RatingForm from '@/components/ui/form/RatingForm';
import WordCard from '@/components/ui/card/WordCard'; 
import { 
  useGetRelatedTechBlogsQuery,
  useGetCommentsQuery
} from '@/services/api';
import { getSafeUrl } from '@/utils/slugGenerator';

import MarkdownRenderer from '@/components/MarkdownRenderer';
import { StructuredContent } from '@/lib/render/structured';


const truncateBody = (text) => {
  if (!text) return '';
  
  // Remove special characters and multiple spaces
  const cleanText = text
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/[!,.?":;]/g, '') // Remove special characters
    .replace(/\n/g, ' ') // Remove newlines
    .replace(/\s+/g, ' ') // Remove multiple spaces
    .trim(); // Remove leading/trailing spaces

  // Get first few words
  const words = cleanText.split(' ').slice(0, 3);
  
  // Only add ... if there are more words
  const hasMoreWords = cleanText.split(' ').length > 5;
  return `${words.join(' ')}${hasMoreWords ? ' ...' : ''}`;
};

export default function TechBlogPostClient({ blog, blogId }) {
  // Initialize with server-fetched blog
  const [blogPost] = useState(blog);
  
  // Use RTK Query hooks for comments and related posts
  const { data: comments = [] } = useGetCommentsQuery({
    contentType: 'TechBlog',
    contentId: blogId
  });
  
  const { data: relatedPosts = [] } = useGetRelatedTechBlogsQuery(blogId);
  
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  if (!blogPost) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  return (
    <div className="min-h-screen text-foreground">
      <div className="ink-wrap">
        {/* Back Button */}
        <div className="py-4 sm:py-6 md:py-8">
          <Link href="/blog" className="ink-back">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back
          </Link>
        </div>
        
        {/* Header Section */}
        <SharedContentHeader content={blogPost} contentType="TechBlog" />
        
        {/* Decorative Line */}
        <div className="w-full mx-auto mt-4 md:mt-8 mb-8 sm:mb-12 md:mb-16">
          <DecorativeLine />
        </div>
        
        {/* Content Section */}
        <div className="w-full mb-16 relative">
          {/* Keep your MarkdownRenderer component */}
          {blogPost.contentFormat === 'tiptap' && blogPost.doc ? (
            <div className="writing-content"><StructuredContent doc={blogPost.doc} /></div>
          ) : (
            <MarkdownRenderer content={blogPost.content} />
          )}
        </div>
        
        {/* Tags */}
        {blogPost.tags && blogPost.tags.length > 0 && (
          <div className="mb-8">
            <div className="flex flex-wrap gap-2">
              {blogPost.tags.map((tag, index) => (
                <span key={index} className="ink-tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
        
        <div className="w-full border-b border-border-color my-12 md:my-16" />
        
        {/* Comments Section */}
        <section className="mb-8 md:mb-14 mt-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 mb-6 sm:mb-8">
            <h2 className="ink-section-h !mb-0">Reader Comments</h2>
            <div className="flex gap-2">
              <button className="p-1.5 sm:p-2 rounded-full border border-border-color">&larr;</button>
              <button className="p-1.5 sm:p-2 rounded-full border border-border-color">&rarr;</button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {comments && comments.length > 0 ? comments.slice(0, 3).map((comment) => (
              <WordCard
                key={comment._id || comment.id}
                author={comment.name}
                content={comment.comment}
                rating={comment.rating || 5}
                date={formatDate(comment.createdAt)}
              />
            )) : (
              <p className="text-[var(--text-muted)]">No comments yet.</p>
            )}
          </div>
        </section>

        {/* Rating Form */}
        <RatingForm contentType="TechBlog" contentId={blogId} />
        
        <div className="w-full border-b border-border-color my-12 md:my-16" />
        
        {/* Related Posts */}
        {relatedPosts && relatedPosts.length > 0 && (
          <section className="mb-8 md:mb-16 mt-12">
            <h2 className="ink-section-h">You Might Also Like</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {relatedPosts.map((post) => (
                <Link 
                  href={getSafeUrl(post, 'blog')} 
                  key={post._id}
                  className="w-full group"
                >
                <div className="clean-container rounded-lg overflow-hidden group transition-all duration-300
                    hover:shadow-[var(--card-hover-shadow)] 
                    hover:translate-y-[var(--card-hover-transform)]
                    cursor-pointer">
                    {/* Image Container */}
                    <div className="relative w-full aspect-[16/9] sm:h-[231.38px] rounded-lg overflow-hidden">
                      <Image
                        src={post.images?.medium || '/placeholder.jpg'}
                        alt={post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        priority={false}
                        quality={75}
                      />
                    </div>

                    <h3 className="font-work-sans text-base sm:text-lg font-medium leading-tight sm:leading-[21px] transition-colors duration-300 group-hover:text-primary">
                      {post.title}
                    </h3>
                  
                    <p className="font-merriweather text-sm text-foreground leading-relaxed sm:leading-[21px]">
                      {truncateBody(post.content)}
                    </p>

                    <div className="flex justify-between items-center mt-auto">
                      <div className="flex items-center justify-center px-2 py-1.5 bg-[rgba(140,140,140,0.1)] rounded transition-colors duration-300 group-hover:bg-[rgba(140,140,140,0.2)]">
                        <span className="font-work-sans text-xs font-medium leading-[14px] text-[var(--text-muted)]">
                          {(post.category ? post.category.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : 'Uncategorized')}
                        </span>
                      </div>

                      <span className="font-work-sans text-xs font-medium leading-[14px] text-[var(--text-muted)]">
                        {formatDate(post.publishedAt || post.createdAt)}
                      </span>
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