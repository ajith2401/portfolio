// Builds /llms.txt (https://llmstxt.org): a plain-Markdown map of the site for AI answer engines.
import { SITE, PROFILE_SUMMARY, PROFILE_FAQ, EXPERIENCE, formatMonth } from './profile-faq.js';
import { toSnippet } from './plain-text.js';
import { encodeSlugForUrl } from '../content-contract/slug.js';

const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const link = (title, path, note) =>
  `- [${clean(title)}](${SITE}${path})${note ? `: ${clean(note)}` : ''}`;

export function buildLlmsTxt({ projects = [], posts = [], stories = [] } = {}) {
  const lines = [
    '# Ajithkumar R',
    '',
    `> ${PROFILE_SUMMARY}`,
    '',
    'Official first-party website. Facts on this page are maintained by Ajithkumar R. He is not Tamil cinema actor Ajith Kumar.',
    '',
    '## Profile',
    link('About and biography', '/about', 'background, certification, quick answers'),
    link('Engineering projects (DevFolio)', '/devfolio', 'full-stack and applied AI work'),
    link('Tech blog', '/blog', 'articles on React, Next.js, Node.js and building products'),
    '- [GitHub](https://github.com/ajith2401)',
    '- [LinkedIn](https://www.linkedin.com/in/ajithkumar-r-a6531a232/)',
    '- [Claude Cert Prep](https://claude.ajithkumarr.com/): free practice platform for Anthropic Claude certifications, built by Ajithkumar R',
    '',
  ];
  lines.push('## Experience');
  for (const e of EXPERIENCE) {
    lines.push(`- ${e.role}, ${e.org} (${e.type}, ${formatMonth(e.start)} – ${formatMonth(e.end)}, ${e.place})${e.summary ? `: ${e.summary}` : ''}`);
  }
  lines.push('');
  const ps = projects.filter((p) => p?.slug && p?.title);
  if (ps.length) {
    lines.push('## Engineering projects');
    for (const p of ps) lines.push(link(p.title, `/devfolio/${encodeURIComponent(p.slug)}`, p.shortDescription));
    lines.push('');
  }
  const bs = posts.filter((b) => b?.slug && b?.title);
  if (bs.length) {
    lines.push('## Articles');
    for (const b of bs) lines.push(link(b.title, `/blog/${encodeURIComponent(b.slug)}`, toSnippet(b.excerpt, { title: b.title })));
    lines.push('');
  }
  lines.push(
    '## Writing and film',
    link('Tamil poetry books', '/books', 'five published poetry collections'),
    link('Quill', '/quill', 'Tamil poems, stories and essays'),
    link('Writer profile', '/writer'),
    link('Screenwriter', '/screenwriter'),
    link('Filmmaker', '/filmmaker'),
    '',
  );
  const ss = stories.filter((s) => s?.slug && s?.title);
  if (ss.length) {
    lines.push('## Featured Tamil short stories');
    for (const s of ss) {
      lines.push(link(s.title, `/quill/${encodeSlugForUrl(s.slug)}`, toSnippet(s.seo?.description || s.excerpt, { max: 200, title: s.title })));
    }
    lines.push('');
  }
  lines.push('## Quick answers');
  for (const { q, a } of PROFILE_FAQ) lines.push(`- **${q}** ${a}`);
  lines.push('', '## Optional', link('Sitemap', '/sitemap.xml'), link('RSS feed', '/api/rss'), '');
  return lines.join('\n');
}
