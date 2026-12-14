// src/app/devfolio/[id]/page.js
import { Project } from '@/models/project.model';
import connectDB from '@/lib/db';
import ProjectDetailClient from './ProjectDetailClient';
import mongoose from 'mongoose';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';
import { toSnippet } from '@/lib/public/plain-text';

const lookupProject = cache(async (id) => {
  await connectDB();
  let project = null;
  let accessType = null;

  if (mongoose.Types.ObjectId.isValid(id)) {
    try {
      project = await Project.findOne({ _id: id, status: 'published' }).lean();
      if (project) accessType = 'objectId';
    } catch (e) {
      console.error('ObjectId query failed:', e);
    }
  }

  if (!project) {
    try {
      project = await Project.findOne({ slug: id.toLowerCase().trim(), status: 'published' }).lean();
      if (project) accessType = 'slug';
    } catch (e) {
      console.error('Slug query failed:', e);
    }
  }

  return project ? { project, accessType } : null;
});

export async function generateMetadata(props) {
  const params = await props.params;

  try {
    const result = await lookupProject(params.id);
    if (!result) return { title: 'Project Not Found', robots: { index: false, follow: false } };
    const { project, accessType } = result;
    
    // Clean up the text for description
    // metaDescription (≤160) when the admin set one; otherwise a word-boundary snippet so Google doesn't truncate.
    const description =
      (project.metaDescription && project.metaDescription.trim()) ||
      toSnippet(project.shortDescription || project.longDescription || '', { title: project.title }) ||
      'Project details';
    
    // Safely handle dates
    let publishedTime, modifiedTime;
    
    try {
      // Handle createdAt date
      if (project.createdAt) {
        publishedTime = project.createdAt instanceof Date 
          ? project.createdAt.toISOString() 
          : new Date(project.createdAt).toISOString();
      }
      
      // Handle updatedAt date
      if (project.updatedAt) {
        modifiedTime = project.updatedAt instanceof Date 
          ? project.updatedAt.toISOString() 
          : new Date(project.updatedAt).toISOString();
      }
    } catch (error) {
      console.error("Date conversion error in metadata:", error);
    }
    
    const canonicalSlug = project.slug ? encodeURIComponent(project.slug) : String(project._id);
    const canonicalUrl = `https://www.ajithkumarr.com/devfolio/${canonicalSlug}`;

    return {
      title: `${project.title}`,
      description: description,
      keywords: [project.category, 'project', 'portfolio', 'development', 'Ajithkumar R'].concat(project.technologies || []).filter(Boolean),
      authors: [{ name: 'Ajithkumar R' }],
      category: project.category,
      robots: accessType === 'objectId' ? { index: false, follow: false } : { index: true, follow: true },
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title: project.title,
        description: description,
        url: canonicalUrl,
        type: 'article',
        publishedTime: publishedTime,
        modifiedTime: modifiedTime,
        authors: ['Ajithkumar R'],
        images: [
          {
            url: project.images?.large || project.images?.medium || 'https://www.ajithkumarr.com/opengraph-image.jpg',
            width: 1200,
            height: 630,
            alt: project.title,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: project.title,
        description: description,
        images: [project.images?.large || project.images?.medium || 'https://www.ajithkumarr.com/twitter-image.jpg'],
      }
    };
  } catch (error) {
    console.error("Error generating metadata:", error);
    return { title: 'Project Details', robots: { index: false, follow: false } };
  }
}

export default async function ProjectDetailPage(props) {
  const params = await props.params;
  const { id } = params;
  const result = await lookupProject(id);

  if (!result) {
    return notFound();
  }

  const { project, accessType } = result;
  if (accessType === 'objectId' && project.slug) {
    permanentRedirect(`/devfolio/${encodeURIComponent(project.slug)}`);
  }

  // Create a safe object for serialization - explicitly handle all nested objects
  const safeProject = {
    _id: project._id.toString(),
    slug: project.slug || '',
    title: project.title || '',
    shortDescription: project.shortDescription || '',
    longDescription: project.longDescription || '',
    contentFormat: project.contentFormat === 'tiptap' ? 'tiptap' : 'markdown',
    doc: project.contentFormat === 'tiptap' && project.doc ? JSON.parse(JSON.stringify(project.doc)) : null,
    category: project.category || '',
    technologies: Array.isArray(project.technologies) ? project.technologies : [],
    achievement: project.achievement || '',
    subtitle: project.subtitle || '',
    stack: Array.isArray(project.stack) ? project.stack : [],
    images: {
      thumbnail: project.images?.thumbnail || '',
      medium: project.images?.medium || '',
      large: project.images?.large || '',
    },
    featured: Boolean(project.featured),
    status: project.status || '',
    stats: project.stats && typeof project.stats === 'object' ? {
      ...project.stats
    } : {},
    links: project.links && typeof project.links === 'object' ? {
      github: project.links.github || '',
      live: project.links.live || '',
      demo: project.links.demo || '',
    } : {},
    features: Array.isArray(project.features) ? project.features : [],
    challenges: Array.isArray(project.challenges) ? project.challenges : [],
    // Convert dates to strings to avoid serialization issues
    createdAt: project.createdAt ? 
      (project.createdAt instanceof Date ? project.createdAt.toISOString() : new Date(project.createdAt).toISOString()) 
      : null,
    updatedAt: project.updatedAt ? 
      (project.updatedAt instanceof Date ? project.updatedAt.toISOString() : new Date(project.updatedAt).toISOString()) 
      : null,
    demoVideo: project.demoVideo || '',
    teamMembers: Array.isArray(project.teamMembers) ? project.teamMembers : [],
    solutions: Array.isArray(project.solutions) ? project.solutions : []
  };

  // Pass project and accessType to client component
  return (
    <ProjectDetailClient project={safeProject} projectId={safeProject._id} />
  );
}