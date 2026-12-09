import { safeJsonLd } from '@/lib/content-contract/structured-data';
// src/app/blog/page.js
import Link from 'next/link';
import connectDB from '@/lib/db';
import { TechBlog } from '@/models';
import TechBlogClient from './TechBlogClient';
import DeveloperSchema from '@/components/schema/DeveloperSchema';
import { notFound } from 'next/navigation';

// Enhanced metadata for better SEO
export const metadata = {
  title: "Tech Blog — React, Next.js, Node.js & Product Engineering",
  description: "Comprehensive tutorials and insights on React.js, Next.js, Node.js, MongoDB, and full stack development by Ajithkumar - Tamil developer and writer.",
  keywords: [
    'React.js tutorials',
    'Next.js guide',
    'MERN stack development',
    'JavaScript best practices',
    'Node.js tutorials',
    'MongoDB optimization',
    'Full stack developer blog',
    'Tamil developer',
    'React hooks tutorial',
    'Express.js guide',
    'Web development tutorials',
    'Frontend development',
    'Backend development',
    'Database design',
    'API development',
    'Modern JavaScript'
  ],
  authors: [{ 
    name: 'Ajithkumar',
    url: 'https://www.ajithkumarr.com/about'
  }],
  openGraph: {
    title: "Technical Blog | Ajithkumar - Full Stack Developer",
    description: "Learn React.js, Next.js, Node.js, and MERN stack development through comprehensive tutorials and real-world examples.",
    url: 'https://www.ajithkumarr.com/blog',
    siteName: 'Ajithkumar',
    images: [
      {
        url: 'https://www.ajithkumarr.com/opengraph-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Ajithkumar Tech Blog - React.js & MERN Stack Tutorials'
      }
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Tech Blog — React, Next.js, Node.js & Product Engineering",
    description: "Learn modern web development with React.js, Next.js, Node.js tutorials and best practices.",
    images: ['https://www.ajithkumarr.com/twitter-image.jpg'],
    creator: '@ajithkumarr'
  },
  alternates: {
    canonical: 'https://www.ajithkumarr.com/blog',
    types: {
      'application/rss+xml': [
        { url: '/api/feed?type=blog', title: 'Tech Blog RSS Feed' }
      ]
    }
  },
  category: 'Technology',
  classification: 'Educational Content'
};

// Set dynamic rendering since we use searchParams
export const dynamic = 'force-dynamic';

// Server component for better SEO
export default async function TechBlogPage(props) {
  const searchParams = await props.searchParams;
  try {
    await connectDB();
    
    // Get query parameters for filtering
    const page = Math.min(10000, Math.max(1, parseInt(searchParams?.page, 10) || 1));
    const category = searchParams?.category;
    const tag = searchParams?.tag;
    const search = searchParams?.search;
    const limit = 12;
    const skip = (page - 1) * limit;

    // Build query based on filters
    let query = { status: 'published' };
    
    if (category) {
      query.category = category;
    }
    
    if (tag) {
      query.tags = { $in: [tag] };
    }
    
    if (search) {
      query.$text = { $search: search };
    }

    // Fetch posts with proper sorting and pagination
    // Only what the page renders: the list, its count and the category chips.
    const [posts, totalPosts, categories] = await Promise.all([
      TechBlog.find(query)
        .sort(search ? { score: { $meta: 'textScore' }, publishedAt: -1 } : { publishedAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('title slug excerpt category tags images publishedAt readTime performance.views averageRating author.name')
        .lean(),
      
      TechBlog.countDocuments(query),
      
      // Get all categories for navigation
      TechBlog.distinct('category', { status: 'published' }),
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalPosts / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    // Serialize data for client component
    const serializedData = {
      posts: posts.map(post => ({
        ...post,
        slug: post.slug,
        _id: post._id.toString(),
        createdAt: post.createdAt?.toString(),
        updatedAt: post.updatedAt?.toString(),
        publishedAt: post.publishedAt?.toString(),
        lastModified: post.lastModified?.toString()
      })),
      pagination: {
        currentPage: page,
        totalPages,
        totalPosts,
        hasNextPage,
        hasPrevPage,
        limit
      },
      filters: {
        categories,
        activeCategory: category,
        activeTag: tag,
        searchQuery: search
      }
    };

    return (
      <>
        {/* Main content rendered directly on server for full crawlability */}
        <TechBlogClient 
          initialPosts={serializedData.posts}
          initialPage={page}
          initialCategory={category || 'all'}
          initialSearch={search || ''}
          initialTotalPages={totalPages}
        />

        {/* Developer Schema for technical expertise */}
        <DeveloperSchema 
          includedSkills={[
            'JavaScript',
            'React.js',
            'Next.js',
            'Node.js',
            'Express.js',
            'MongoDB',
            'MERN Stack',
            'Full Stack Development',
            'RESTful APIs',
            'Web Development',
            'Frontend Development',
            'Backend Development',
            'Database Design',
            'TypeScript',
            'GraphQL',
            'AWS',
            'Docker'
          ]} 
        />
        
        {/* Main content */}
        <TechBlogClient
          initialPosts={serializedData.posts}
          initialTotalPages={serializedData.pagination.totalPages}
          categories={serializedData.filters.categories}
          initialPageParam={typeof searchParams?.page === 'string' ? searchParams.page : '1'}
          initialCategoryParam={typeof searchParams?.category === 'string' ? searchParams.category : ''}
          initialSearchParam={typeof searchParams?.search === 'string' ? searchParams.search : ''}
        />

        {/* Additional structured data for blog listing */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd({
              "@context": "https://schema.org",
              "@type": "Blog",
              "@id": "https://www.ajithkumarr.com/blog#blog",
              "mainEntityOfPage": {
                "@type": "WebPage",
                "@id": "https://www.ajithkumarr.com/blog"
              },
              "name": "Ajithkumar Technical Blog",
              "description": "Technical blog covering React.js, Next.js, Node.js, and MERN stack development",
              "url": "https://www.ajithkumarr.com/blog",
              "author": {
                "@type": "Person",
                "@id": "https://www.ajithkumarr.com/#ajithkumar",
                "name": "Ajithkumar"
              },
              "publisher": {
                "@type": "Person",
                "@id": "https://www.ajithkumarr.com/#ajithkumar"
              },
              "inLanguage": "en-US",
              "keywords": "React.js, Next.js, Node.js, MERN stack, JavaScript, web development, Tamil developer",
              "blogPost": posts.slice(0, 5).map(post => ({
                "@type": "BlogPosting",
                "@id": `https://www.ajithkumarr.com/blog/${post.slug || post._id}`,
                "headline": post.title,
                "description": post.excerpt,
                "url": `https://www.ajithkumarr.com/blog/${post.slug || post._id}`,
                "datePublished": post.publishedAt,
                "author": {
                  "@type": "Person",
                  "name": post.author?.name || "Ajithkumar"
                },
                "mainEntityOfPage": {
                  "@type": "WebPage",
                  "@id": `https://www.ajithkumarr.com/blog/${post.slug || post._id}`
                }
              }))
            })
          }}
        />
      </>
    );
  } catch (error) {
    console.error('Blog page error:', error);
    
    // Return not found for critical errors
    if (error.name === 'MongoNetworkError') {
      notFound();
    }
    
    // Fallback UI for other errors
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">
            Technical Blog - Temporarily Unavailable
          </h1>
          <p className="text-gray-600 mb-8">
            We&lsquo;re experiencing technical difficulties. Please try again later.
          </p>
          <Link 
            href="/" 
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }
}