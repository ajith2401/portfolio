// src/app/api/tech-blog/route.js 
import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { TechBlog } from '@/models';
import { escapeRegex, parseLimit, parsePage, parseSearch } from '@/lib/public/list-params';

// Add this to prevent static generation attempts
export const dynamic = 'force-dynamic';

// GET all tech blogs with pagination
export async function GET(request) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    
    // Pagination parameters
    const page = parsePage(searchParams.get('page'));
    const limit = parseLimit(searchParams.get('limit'), 9);
    const skip = (page - 1) * limit;
    
    // Filter parameters
    const category = parseSearch(searchParams.get('category'), 60);
    const search = parseSearch(searchParams.get('search'));

    // Public API: only published posts, whatever the query string says.
    const query = { status: 'published' };

    if (category && category.toLowerCase() !== 'all') {
      query.category = category;
    }
    
    // Add search functionality
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      query.$or = [{ title: rx }, { subtitle: rx }, { content: rx }, { category: rx }, { tags: rx }];
    }

    // Count total documents for pagination
    const totalBlogsPromise = TechBlog.countDocuments(query);
    
    // Define projection to exclude large content field from list view
    const projection = {
      content: 0, // Exclude full content for better performance
      ratings: 0, // reviewer names and emails are private
      'author.email': 0,
      __v: 0,
    };
    
    // Fetch blogs with pagination
    const [totalBlogs, techBlogs] = await Promise.all([
      totalBlogsPromise,
      TechBlog.find(query, projection).sort({ publishedAt: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    ]);
    
    // Calculate pagination metadata
    const pages = Math.ceil(totalBlogs / limit);
    
    // Return structured response matching RTK Query expectations
    return NextResponse.json({
      techBlogs, // Array of blog posts
      pagination: {
        total: totalBlogs,
        pages, // Total pages
        page,   // Current page
        limit,  // Items per page
        hasNextPage: page < pages,
        hasPrevPage: page > 1
      }
    }, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400'
      }
    });
  } catch (error) {
    console.error('Error fetching tech blogs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tech blogs' },
      { status: 500 }
    );
  }
}

// // POST new tech blog
// export async function POST(request) {
//   try {
//     await connectDB();
    
//     const data = await request.json();
//     const blog = await TechBlog.create(data);
    
//     return NextResponse.json(blog, { status: 201 });
//   } catch (error) {
//     console.error('Error creating tech blog:', error);
//     return NextResponse.json(
//       { error: 'Failed to create tech blog' },
//       { status: 500 }
//     );
//   }
// }
