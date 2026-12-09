// src/app/devfolio/page.js
import DevfolioClient from "./DevfolioClient";
import { Project } from '@/models/project.model';
import connectDB from '@/lib/db';
import { safeJsonLd } from '@/lib/content-contract/structured-data';
import { buildCollectionJsonLd } from '@/lib/public/collection-jsonld';
import SectionBreadcrumb from '@/components/schema/SectionBreadcrumb';

// Enhanced metadata for better SEO - targeting developer-focused keywords
// Rebuilt at most hourly: project writes in the admin do not call on-demand revalidation,
// and the default view shows only this server list, so without this a new project stays
// invisible until the next deploy.
export const revalidate = 3600;

export const metadata = {
  title: "Full-Stack & Applied AI Engineering Projects",
  description: "Full-stack and applied AI projects by Ajithkumar R: Aham on Google Play, Claude Cert Prep, the SEVAI WhatsApp bot and more, built with Next.js and Node.js.",
  keywords: [
    "Ajithkumar R",
    "Ajithkumar developer", 
    "Ajithkumar full stack developer",
    "Ajithkumar MERN stack developer",
    "Ajithkumar ReactJS developer",
    "Ajithkumar NodeJS developer",
    "Claude Certified Architect",
    "MERN stack",
    "Full stack developer",
    "JavaScript developer",
    "React.js developer",
    "Node.js developer",
    "MongoDB developer",
    "Express.js developer",
    "web application development"
  ],
  alternates: {
    canonical: "https://www.ajithkumarr.com/devfolio",
  },
  openGraph: {
    title: "Ajithkumar R | Full Stack Developer & AI Architect",
    description: "Explore technical projects showcasing expertise in React.js, Next.js, Node.js, TypeScript, Express.js, MongoDB, and AI system architecture.",
    images: [
      {
        url: 'https://www.ajithkumarr.com/opengraph-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Ajithkumar R - Full Stack Developer Portfolio'
      }
    ],
    type: 'website',
    url: 'https://www.ajithkumarr.com/devfolio',
    siteName: 'Ajithkumar R - Full Stack Developer'
  },
  twitter: {
    card: 'summary_large_image',
    title: "Ajithkumar R | Full Stack Developer & AI Architect",
    description: "Explore technical projects showcasing expertise in React.js, Next.js, Node.js, TypeScript, Express.js, MongoDB, and AI system architecture.",
    images: ['https://www.ajithkumarr.com/twitter-image.jpg'],
    creator: '@ajithkumarr'
  }
};

// Loading component for Suspense
function DevfolioLoading() {
  return <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500"></div>
  </div>
}

// Server component with enhanced SEO
export default async function DevfolioPage() {
  let safeProjects = [];
  try {
    await connectDB();
    
    // Pre-render the page with initial data
    const projects = await Project.find({ status: 'published' })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    // Convert MongoDB documents to plain objects and include slug
    safeProjects = projects.map(project => ({
      _id: project._id.toString(),
      slug: project.slug,
      title: project.title,
      shortDescription: project.shortDescription,
      category: project.category,
      technologies: project.technologies,
      publishedAt: project.publishedAt,
      images: project.images,
      performance: project.performance,
      featured: project.featured,
      createdAt: project.createdAt?.toString(),
      updatedAt: project.updatedAt?.toString()
    }));
  } catch (error) {
    console.error('Error prefetching devfolio projects on server:', error);
  }

  const collectionLd = safeProjects.length
    ? buildCollectionJsonLd({
        path: '/devfolio',
        name: 'Full-stack and applied AI projects by Ajithkumar R',
        description: 'Web apps, mobile apps, AI tools and chatbots built by Ajithkumar R.',
        items: safeProjects.filter((p) => p.slug).map((p) => ({ path: `/devfolio/${encodeURIComponent(p.slug)}`, name: p.title })),
      })
    : null;

  return (
    <>
      <SectionBreadcrumb path="/devfolio" name="DevFolio" />
      {collectionLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(collectionLd) }} />
      )}
      <DevfolioClient initialProjects={safeProjects} />
    </>
  );
}