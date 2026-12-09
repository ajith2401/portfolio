import HomeClient from './home/HomeClient';
import PersonSchema from '@/components/schema/PersonSchema';
import DeveloperSchema from '@/components/schema/DeveloperSchema';
import TechnicalKeywords from '@/components/SEO/TechnicalKeywords';

export const metadata = {
  alternates: {
    canonical: 'https://www.ajithkumarr.com',
  },
};

// JSON-LD is rendered here, on the server: <script> tags inside a client component trigger a React error.
export default function Page() {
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

      <HomeClient />
    </>
  );
}
