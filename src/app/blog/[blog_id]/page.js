import { isPrerenderSafeSlug } from '@/lib/static-params';
import { safeJsonLd, buildBreadcrumbJsonLd } from '@/lib/content-contract/structured-data';
// src/app/blog/[blog_id]/page.js
import { cache } from 'react';
import { toSnippet } from '@/lib/public/plain-text';
import { notFound, permanentRedirect } from 'next/navigation';
import { TechBlog } from '@/models/techblog.model';
import connectDB from '@/lib/db';
import mongoose from 'mongoose';
import BlogDetailClient from './TechBlogPostClient';
import { toPublicTechBlog } from '@/lib/public/tech-blog';

// Helper to check if string is ObjectId
function isObjectId(str) {
  return mongoose.Types.ObjectId.isValid(str);
}

// Helper to log page access for monitoring
function logPageAccess(identifier, accessType, userAgent) {
  const timestamp = new Date().toISOString();
  console.log(`[PAGE] ${timestamp} | /blog/${identifier} | ${accessType} | UA: ${userAgent?.substring(0, 50) || 'unknown'}`);
}

const getTechBlog = cache(async (blog_id) => {
  try {
    const conn = await connectDB();
    if (!conn) {
      throw new Error('Database connection failed');
    }
    
    let techBlog;
    
    // First, try to find by slug (published only)
    if (!isObjectId(blog_id)) {
      techBlog = await TechBlog.findOne({ 
        slug: blog_id.toLowerCase().trim(),
        status: 'published'
      }).lean();
      
      if (techBlog) {
        logPageAccess(blog_id, 'SLUG-SUCCESS', '');
        return { techBlog, accessType: 'slug' };
      }
    }
    
    // If it's a valid ObjectId, try ObjectId (published only)
    if (isObjectId(blog_id)) {
      techBlog = await TechBlog.findOne({ 
        _id: blog_id,
        status: 'published'
      }).lean();
      
      if (techBlog) {
        logPageAccess(blog_id, 'OBJECTID-SUCCESS', '');
        return { techBlog, accessType: 'objectId' };
      }
    }
    
    logPageAccess(blog_id, 'NOT-FOUND', '');
    return null;
    
  } catch (error) {
    console.error('Error fetching tech blog:', error);
    logPageAccess(blog_id, 'ERROR', '');
    return null;
  }
});

// Generate metadata for SEO
export async function generateMetadata(props) {
  const params = await props.params;
  const { blog_id } = params;

  try {
    const result = await getTechBlog(blog_id);
    
    if (!result) {
      return {
        title: 'Blog Post Not Found',
        description: 'The requested blog post could not be found. Browse other tech articles by Ajithkumar R.',
        robots: { index: false, follow: false }
      };
    }
    
    const { techBlog, accessType } = result;
    
    // All canonical and OG URLs should use techBlog.slug if available
    const canonicalUrl = techBlog.slug 
      ? `https://www.ajithkumarr.com/blog/${encodeURIComponent(techBlog.slug)}`
      : `https://www.ajithkumarr.com/blog/${techBlog._id}`;
    
    // The CMS stores excerpts as Markdown; search results must get plain text without the repeated title.
    const description =
      toSnippet(techBlog.metaDescription || techBlog.excerpt || techBlog.content, { title: techBlog.title }) ||
      `${techBlog.title}: a technical article by Ajithkumar R`;
    const socialDescription = (custom) => (custom ? toSnippet(custom) : description);

    return {
      // Keep the whole result title near Google's ~60-character display: long titles drop the site suffix.
      title: techBlog.title.length > 46 ? { absolute: techBlog.title } : techBlog.title,
      description,
      keywords: techBlog.tags ? techBlog.tags.join(', ') : 'web development, programming, technology',
      authors: [{ name: techBlog.author?.name || 'Ajithkumar R' }],
      creator: techBlog.author?.name || 'Ajithkumar R',
      publisher: 'Ajithkumar R',
      robots: accessType === 'objectId'
        ? { index: false, follow: false }
        : { index: true, follow: true },
      openGraph: {
        title: techBlog.seo?.ogTitle || techBlog.title,
        description: socialDescription(techBlog.seo?.ogDescription),
        url: canonicalUrl,
        siteName: 'Ajithkumar R',
        type: 'article',
        publishedTime: techBlog.publishedAt,
        modifiedTime: techBlog.updatedAt,
        authors: [techBlog.author?.name || 'Ajithkumar R'],
        section: techBlog.category,
        tags: techBlog.tags,
        images: [{
          url: techBlog.images?.large || techBlog.images?.medium || 'https://www.ajithkumarr.com/opengraph-image.jpg',
          width: 1200,
          height: 630,
          alt: techBlog.title
        }]
      },
      twitter: {
        card: 'summary_large_image',
        title: techBlog.seo?.twitterTitle || techBlog.title,
        description: socialDescription(techBlog.seo?.twitterDescription),
        creator: '@ajithkumarr',
        images: [techBlog.images?.large || techBlog.images?.medium || 'https://www.ajithkumarr.com/twitter-image.jpg']
      },
      alternates: {
        canonical: canonicalUrl
      },
      other: {
        'article:author': techBlog.author?.name || 'Ajithkumar R',
        'article:section': techBlog.category,
        'article:published_time': techBlog.publishedAt,
        'article:modified_time': techBlog.updatedAt,
        'article:tag': techBlog.tags?.join(',') || ''
      }
    };
  } catch (error) {
    console.error('Error generating metadata:', error);
    return {
      title: 'Tech Blog',
      description: 'Technical blog posts by Ajithkumar R',
      robots: 'noindex, nofollow'
    };
  }
}

// JSON-LD structured data for better SEO
function generateStructuredData(techBlog) {
  const canonicalUrl = `https://www.ajithkumarr.com/blog/${encodeURIComponent(techBlog.slug || techBlog._id)}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${canonicalUrl}#blogpost`,
    url: canonicalUrl,
    headline: techBlog.title,
    description: toSnippet(techBlog.metaDescription || techBlog.excerpt || techBlog.content, { max: 300, title: techBlog.title }),
    image: techBlog.images?.large || techBlog.images?.medium || 'https://www.ajithkumarr.com/opengraph-image.jpg',
    author: {
      '@type': 'Person',
      '@id': 'https://www.ajithkumarr.com/#ajithkumar',
      name: techBlog.author?.name || 'Ajithkumar R',
      url: 'https://www.ajithkumarr.com/about'
    },
    publisher: {
      '@type': 'Person',
      '@id': 'https://www.ajithkumarr.com/#ajithkumar',
      name: 'Ajithkumar R',
      url: 'https://www.ajithkumarr.com'
    },
    datePublished: techBlog.publishedAt,
    dateModified: techBlog.updatedAt || techBlog.publishedAt,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl
    },
    keywords: techBlog.tags?.join(', ') || '',
    articleSection: techBlog.category,
    ...(techBlog.wordCount ? { wordCount: techBlog.wordCount } : {}),
    timeRequired: `PT${techBlog.readTime || 5}M`,
    isPartOf: { '@id': 'https://www.ajithkumarr.com/blog#blog' },
    inLanguage: 'en-US'
  };
}

// Main page component
export default async function BlogDetailPage(props) {
  const params = await props.params;
  const { blog_id } = params;
  let techBlog = null;
  let accessType = null;

  if (mongoose.Types.ObjectId.isValid(blog_id)) {
    try {
      techBlog = await TechBlog.findOne({ _id: blog_id, status: 'published' }).lean();
      if (techBlog) accessType = 'objectId';
    } catch (e) {}
  }
  if (!techBlog) {
    techBlog = await TechBlog.findOne({ slug: blog_id, status: 'published' }).lean();
    if (techBlog) accessType = 'slug';
  }
  if (!techBlog) {
    return notFound();
  }

  if (accessType === 'objectId' && techBlog.slug) {
    permanentRedirect(`/blog/${encodeURIComponent(techBlog.slug)}`);
  }

  // Convert MongoDB _id to string for client component
  // Public shape only: drafts are never rendered, and no author/reviewer email reaches the HTML.
  const techBlogData = toPublicTechBlog(techBlog);

  const canonicalUrl = `https://www.ajithkumarr.com/blog/${encodeURIComponent(techBlogData.slug || techBlogData._id)}`;
  const structuredData = generateStructuredData(techBlogData);
  const breadcrumbData = buildBreadcrumbJsonLd([
    { name: 'Home', url: 'https://www.ajithkumarr.com' },
    { name: 'Blog', url: 'https://www.ajithkumarr.com/blog' },
    { name: techBlogData.title, url: canonicalUrl },
  ]);

  return (
    <>
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(structuredData)
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(breadcrumbData)
        }}
      />
      
      <BlogDetailClient blog={techBlogData} blogId={techBlogData._id} />
    </>
  );
}

// Generate static params for better performance (optional)
export async function generateStaticParams() {
  try {
    await connectDB();
    
    // Only generate for published tech blogs with slugs
    const techBlogs = await TechBlog.find({ 
      status: 'published',
      slug: { $exists: true, $nin: [null, ''] }
    })
    .select('slug')
    .limit(100) // Limit for build performance
    .lean();
    
    return techBlogs.filter((t) => isPrerenderSafeSlug(t.slug)).map((techBlog) => ({
      blog_id: techBlog.slug,
    }));
  } catch (error) {
    console.error('Error generating static params:', error);
    return [];
  }
}

// Configure dynamic behavior
export const dynamic = 'force-dynamic';
export const revalidate = 3600; // Revalidate every hour