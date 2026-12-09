import connectDB from '@/lib/db';
import { Project, TechBlog } from '@/models';
import { buildLlmsTxt } from '@/lib/public/llms-txt';

export const revalidate = 3600;

export async function GET() {
  let projects = [];
  let posts = [];
  try {
    await connectDB();
    [projects, posts] = await Promise.all([
      Project.find({ status: 'published' }).sort({ featured: -1, priority: -1, publishedAt: -1 })
        .select('title slug shortDescription').limit(30).lean(),
      TechBlog.find({ status: 'published' }).sort({ publishedAt: -1 })
        .select('title slug excerpt').limit(30).lean(),
    ]);
  } catch (error) {
    console.error('llms.txt: content lookup failed, serving the static part', error?.message);
  }
  return new Response(buildLlmsTxt({ projects, posts }), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
