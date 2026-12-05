// src/app/sitemap.js
import { TechBlog, Writing, Project, Book } from '@/models';
import connectDB from '@/lib/db';
import { buildSitemapEntries } from '@/lib/public/sitemap-entries.js';
import { withBookVisibility } from '@/lib/content-contract/book-visibility.js';
import { getSiteUrl } from '@/lib/public/site.js';

export const revalidate = 3600;

export default async function sitemap() {
  const siteUrl = getSiteUrl();
  try {
    await connectDB();

    const [techBlogs, writings, projects, books] = await Promise.all([
      TechBlog.find({
        status: 'published',
        slug: { $exists: true, $nin: [null, ''] },
        title: { $exists: true, $nin: [null, ''] }
      })
        .select('slug title status updatedAt publishedAt createdAt images seo.robots.index')
        .sort({ publishedAt: -1 })
        .lean(),

      Writing.find({
        status: 'published',
        // The CMS's "hide from search engines" switch: such pages are noindex, so keep them out of the sitemap too.
        'seo.robots.index': { $ne: false },
        slug: { $exists: true, $nin: [null, ''] },
        title: { $exists: true, $nin: [null, ''] }
      })
        .select('slug title updatedAt publishedAt createdAt images seo.robots')
        .sort({ publishedAt: -1 })
        .lean(),

      Project.find({
        status: 'published',
        slug: { $exists: true, $nin: [null, ''] },
        title: { $exists: true, $nin: [null, ''] }
      })
        .select('slug title status updatedAt publishedAt createdAt images seo.robots.index')
        .sort({ publishedAt: -1 })
        .lean(),
        
      Book.find(withBookVisibility({
        slug: { $exists: true, $nin: [null, ''] },
        title: { $exists: true, $nin: [null, ''] }
      }))
        .select('slug title updatedAt createdAt publishYear coverImage')
        .sort({ publishYear: -1 })
        .lean(),
    ]);

    const allRoutes = buildSitemapEntries(
      { techBlogs, writings, projects, books },
      { siteUrl, section: 'quill' }
    );

    console.log(
      `[SITEMAP] Generated ${allRoutes.length} URLs (blogs=${techBlogs.length}, writings=${writings.length}, projects=${projects.length}, books=${books.length})`
    );
    return allRoutes;
  } catch (error) {
    console.error('Error generating sitemap:', error);
    return [
      { url: siteUrl, changeFrequency: 'weekly', priority: 1.0 },
      { url: `${siteUrl}/blog`, changeFrequency: 'weekly', priority: 0.9 },
      { url: `${siteUrl}/quill`, changeFrequency: 'daily', priority: 0.95 },
      { url: `${siteUrl}/devfolio`, changeFrequency: 'weekly', priority: 0.8 },
    ];
  }
}
