import HomeClient from './home/HomeClient';
import PersonSchema from '@/components/schema/PersonSchema';
import DeveloperSchema from '@/components/schema/DeveloperSchema';
import TechnicalKeywords from '@/components/SEO/TechnicalKeywords';
import { countPublishedWritings } from '@/lib/public-writings';
import { formatArchiveCount } from '@/lib/public/archive-count';

export const metadata = {
  alternates: {
    canonical: 'https://www.ajithkumarr.com',
  },
};

// JSON-LD is rendered here, on the server: <script> tags inside a client component trigger a React error.
export const revalidate = 3600;

export default async function Page() {
  const archiveCount = formatArchiveCount(await countPublishedWritings());
  return (
    <>
      {/* Entity Schemas */}
      <PersonSchema includeFullBio={true} />
      <DeveloperSchema includedSkills={[
        'Full Stack Development',
        'Applied AI Engineering',
        'LLM Application Development',
        'React.js',
        'Next.js',
        'Node.js',
        'Express.js',
        'MongoDB',
        'TypeScript',
        'Applied AI & Automation'
      ]} />
      <TechnicalKeywords />

      <HomeClient archiveCount={archiveCount} />
    </>
  );
}
