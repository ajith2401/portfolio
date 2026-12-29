// src/app/devfolio/[id]/ProjectDetailClient.js
"use client";

import { useState, useEffect } from "react";
import { projectLinks, projectStack } from "@/lib/ink/project-fields";
import Image from "next/image";
import Link from "next/link";
import {
  Github,
  ExternalLink,
  ArrowLeft,
  Instagram,
  Facebook,
  MessageCircle,
  Mail,
  Copy,
} from "lucide-react";
import DecorativeLine from "@/components/ui/DecorativeLine";
import ShareButtons from "@/components/layout/ShareButtons";
import ProjectSchema from "@/components/schema/ProjectSchema";
import { getSafeUrl } from "@/utils/slugGenerator";

// Replace the MarkdownRenderer component in ProjectDetailClient.js

import MarkdownRenderer from "@/components/MarkdownRenderer";
import { StructuredContent } from "@/lib/render/structured";
import { safeExternalHref } from "@/lib/public/safe-href";

export default function ProjectDetailClient({ project, projectId }) {
  const [relatedProjects, setRelatedProjects] = useState([]);
  const filledStats = Object.entries(project?.stats || {}).filter(
    ([, value]) =>
      value !== null && value !== undefined && String(value).trim() !== "",
  );

  useEffect(() => {
    // Fetch related projects based on category
    async function fetchRelatedProjects() {
      try {
        const res = await fetch(`/api/projects/${projectId}/related`);
        if (res.ok) {
          const data = await res.json();
          setRelatedProjects(data.data.projects || []);
        }
      } catch (error) {
        console.error("Error fetching related projects:", error);
      }
    }

    fetchRelatedProjects();
  }, [projectId]);

  return (
    <div className="min-h-screen text-foreground">
      <ProjectSchema project={project} />
      <div className="ink-wrap">
        {/* Back Button */}
        <div className="py-4 sm:py-6 md:py-8">
          <Link
            href="/devfolio"
            className="ink-back"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Projects
          </Link>
        </div>

        {/* Header Section */}
        <div className="w-full mb-10 md:mb-14">
          <div className="relative mb-8 aspect-[16/9] max-h-[32rem] w-full overflow-hidden bg-[var(--bg-tertiary)]">
            <Image
              src={
                project.images?.large ||
                project.images?.medium ||
                "/placeholder.jpg"
              }
              alt={project.title}
              fill
              sizes="(max-width: 1100px) 100vw, 1064px"
              className="object-cover"
              priority
              quality={90}
            />
          </div>

          <div className="space-y-4">
            <p className="ink-dh-meta !mb-0">
              <span>{project.category}</span>
              {project.achievement && (
                <span>{project.achievement}</span>
              )}
            </p>

            <h1 className="ink-dh-title">
              {project.title}
            </h1>
            {project.subtitle && (
              <p className="ink-dh-sub">{project.subtitle}</p>
            )}

            <div className="flex flex-wrap gap-2 my-4">
              {projectStack(project).map((tech) => (
                  <span
                    key={tech}
                    className="ink-tag"
                  >
                    {tech}
                  </span>
                ))}
            </div>
            <div className="my-6">
              <div className="flex flex-wrap gap-4 mb-4">
                {safeExternalHref(projectLinks(project).github) && (
                  <a
                    href={safeExternalHref(projectLinks(project).github)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ink-btn"
                  >
                    <Github size={18} aria-hidden="true" />
                    <span>View Code</span>
                  </a>
                )}
                {safeExternalHref(projectLinks(project).live) && (
                  <a
                    href={safeExternalHref(projectLinks(project).live)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ink-btn ink-btn-solid"
                  >
                    <ExternalLink size={18} aria-hidden="true" />
                    <span>Live Demo</span>
                  </a>
                )}
                {safeExternalHref(projectLinks(project).demo) &&
                  !safeExternalHref(projectLinks(project).live) && (
                    <a
                      href={safeExternalHref(projectLinks(project).demo)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ink-btn ink-btn-solid"
                    >
                      <ExternalLink size={18} aria-hidden="true" />
                      <span>View Demo</span>
                    </a>
                  )}
              </div>

              <div className="self-start sm:self-end">
                <ShareButtons />
              </div>
            </div>
          </div>
        </div>

        {/* Decorative Line */}
        <div className="w-full mx-auto md:mt-8 mb-8 sm:mb-12 md:mb-16">
          <DecorativeLine />
        </div>

        {/* Content Section */}
        <div className="w-full mb-16 relative">
          {/* Use MarkdownRenderer for the content */}
          {project.contentFormat === "tiptap" && project.doc ? (
            <div className="writing-content">
              <StructuredContent doc={project.doc} />
            </div>
          ) : (
            <MarkdownRenderer content={project.longDescription} />
          )}

          {/* Project Stats */}
          {/* The CMS stores empty stats as '' — only show metrics that actually have a value. */}
          {filledStats.length > 0 && (
            <div className="my-12">
              <h2 className="ink-section-h">
                Project Impact
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filledStats.map(([key, value]) => (
                  <div
                    key={key}
                    className="p-4 clean-container"
                  >
                    <div className="text-[1.75rem] font-medium leading-tight text-primary">
                      {value}
                    </div>
                    <div className="text-sm text-secondary-500 capitalize">
                      {key}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Features Section */}
          {project.features && project.features.length > 0 && (
            <div className="my-12">
              <h2 className="ink-section-h">
                Key Features
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {project.features.map((feature, index) => (
                  <li
                    key={index}
                    className="flex items-center gap-2 text-secondary-600"
                  >
                    <span aria-hidden="true" className="h-px w-3 shrink-0 bg-[var(--text-muted)]"></span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Challenges Section */}
          {project.challenges && project.challenges.length > 0 && (
            <div className="my-12">
              <h2 className="ink-section-h">
                Challenges Overcome
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {project.challenges.map((challenge, index) => (
                  <li
                    key={index}
                    className="flex items-center gap-2 text-secondary-600"
                  >
                    <span aria-hidden="true" className="h-px w-3 shrink-0 bg-[var(--text-muted)]"></span>
                    {challenge}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="w-full border-b border-border-color my-12 md:my-16" />

        {/* Related Projects */}
        {Array.isArray(relatedProjects) && relatedProjects.length > 0 ? (
          <section className="mb-8 md:mb-16 mt-12">
            <h2 className="ink-section-h">
              Similar Projects
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {relatedProjects.map((relatedProject) => (
                <Link
                  href={getSafeUrl(relatedProject, "devfolio")}
                  key={relatedProject._id || Math.random()}
                  className="w-full group"
                >
                  <div
                    className="flex flex-col gap-4 sm:gap-6 p-4 rounded-lg transition-all duration-300 ease-in-out 
                    hover:shadow-[var(--card-hover-shadow)] 
                    hover:translate-y-[var(--card-hover-transform)] 
                    hover:bg-[var(--card-hover-bg)]"
                  >
                    {/* Image Container */}
                    <div className="relative w-full aspect-[16/9] sm:h-[231.38px] rounded-lg overflow-hidden">
                      <Image
                        src={
                          relatedProject?.images?.medium || "/placeholder.jpg"
                        }
                        alt={relatedProject?.title || "Project image"}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        priority={false}
                        quality={75}
                      />
                    </div>

                    <h3 className="font-work-sans text-base sm:text-lg font-medium leading-tight sm:leading-[21px] transition-colors duration-300 group-hover:text-primary">
                      {relatedProject?.title || "Untitled Project"}
                    </h3>

                    <p className="font-merriweather text-sm text-foreground leading-relaxed sm:leading-[21px] line-clamp-3">
                      {relatedProject?.shortDescription || ""}
                    </p>

                    <div className="flex flex-wrap gap-2 mt-2">
                      {projectStack(relatedProject, 3).map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-1 text-xs bg-secondary-100 text-secondary-600 rounded-md"
                          >
                            {tech}
                          </span>
                        ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
