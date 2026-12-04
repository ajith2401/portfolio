// src/app/api/projects/route.js
import { NextResponse } from 'next/server';
import { Project } from '@/models/project.model';
import connectDB from '@/lib/db';
import { escapeRegex, parseLimit, parsePage, parseSearch } from '@/lib/public/list-params';

export const dynamic = 'force-dynamic';

// Helper function to parse query parameters
function parseQueryParams(request) {
  const searchParams = request.nextUrl.searchParams;
  
  const page = parsePage(searchParams.get('page'));
  const limit = parseLimit(searchParams.get('limit'), 9);

  // Sorting: whitelist only. 'date' (sent by the client) means newest first, matching the server-rendered page.
  const SORTS = { date: 'createdAt', createdAt: 'createdAt', publishedAt: 'publishedAt', title: 'title' };
  const sortField = SORTS[searchParams.get('sortBy')] || 'createdAt';
  const sortOrder = searchParams.get('sortOrder') === 'asc' ? 1 : -1;

  // Filtering. Public API: only published projects, whatever the query string says.
  const category = parseSearch(searchParams.get('category'), 60);
  const featured = searchParams.get('featured');
  const search = parseSearch(searchParams.get('search'));

  const filter = { status: 'published' };

  if (category && category.toLowerCase() !== 'all') {
    filter.category = category;
  }
  
  if (featured) {
    filter.featured = featured === 'true';
  }
  
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: rx }, { shortDescription: rx }, { subtitle: rx }, { category: rx }, { stack: rx }];
  }
  
  return { 
    page, 
    limit, 
    sort: sortField === 'title' ? { title: sortOrder } : { [sortField]: sortOrder, createdAt: sortOrder },
    filter
  };
}

export async function GET(request) {
  try {
    await connectDB();
    
    const { page, limit, sort, filter } = parseQueryParams(request);
    const skip = (page - 1) * limit;
    
    // Define fields to select (projection)
    // Only include needed listing fields
    const projection = {
      slug: 1,
      _id: 1,
      title: 1,
      subtitle: 1,
      shortDescription: 1,
      category: 1,
      technologies: 1,
      stack: 1,
      github: 1,
      liveUrl: 1,
      demoUrl: 1,
      publishedAt: 1,
      createdAt: 1,
      images: 1,
      performance: 1,
      featured: 1
    };
    
    const [totalProjects, projects] = await Promise.all([
      Project.countDocuments(filter),
      Project.find(filter, projection).sort(sort).skip(skip).limit(limit).lean(),
    ]);
    
    // Calculate pagination metadata
    const pages = Math.ceil(totalProjects / limit);
    
    // Return structured response matching RTK Query expectations
    return NextResponse.json({
      projects, // Array of projects
      pagination: {
        total: totalProjects,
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
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}