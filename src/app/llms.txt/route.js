import connectDB from '@/lib/db';
import { Project, TechBlog, Writing } from '@/models';
import { isGenericTitle } from '@/lib/content-contract/seo';
import { buildLlmsTxt } from '@/lib/public/llms-txt';

export const revalidate = 3600;

export async function GET() {
  let projects = [];
  let posts = [];
  let stories = [];
  try {
    await connectDB();
    [projects, posts, stories] = await Promise.all([
      Project.find({ status: 'published' }).sort({ featured: -1, priority: -1, publishedAt: -1 })
        .select('title slug shortDescription').limit(30).lean(),
      TechBlog.find({ status: 'published' }).sort({ publishedAt: -1 })
        .select('title slug excerpt').limit(30).lean(),
      // Named, full-length stories only: untitled micro-pieces are listed on /quill itself.
      Writing.find({ status: 'published', category: 'short story', wordCount: { $gte: 500 } })
        .sort({ wordCount: -1 }).select('title slug excerpt seo.description').limit(40).lean(),
    ]);
    stories = stories.filter((s) => !isGenericTitle(s.title));
  } catch (error) {
    console.error('llms.txt: content lookup failed, serving the static part', error?.message);
  }
  return new Response(buildLlmsTxt({ projects, posts, stories }), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
