import React from 'react';
import { safeJsonLd } from '@/lib/content-contract/structured-data';
import AboutClient from './AboutClient';
import { PROFILE_FAQ, EXPERIENCE, formatMonth, faqPageJsonLd } from '@/lib/public/profile-faq';
import SectionBreadcrumb from '@/components/schema/SectionBreadcrumb';

export const metadata = {
  title: { absolute: 'About Ajithkumar R — Full-Stack & Applied AI Engineer, Tamil Writer & Filmmaker' },
  description:
    'Ajithkumar R: Software Engineer at Accel4, full-stack and applied AI engineer, Claude Certified Architect (CCA-F) and published Tamil poet in Bengaluru.',
  keywords: [
    'About Ajithkumar R',
    'Ajithkumar writer biography',
    'Ajith Kumar writer',
    'Ajithkumar screenwriter',
    'Ajithkumar filmmaker',
    'Tamil poet Ajithkumar',
    'Ajithkumar Bengaluru'
  ],
  alternates: {
    canonical: 'https://www.ajithkumarr.com/about',
  },
  openGraph: {
    title: 'About Ajithkumar R — Full-Stack & Applied AI Engineer, Tamil Writer & Filmmaker',
    description:
      'Ajithkumar R: Software Engineer at Accel4, full-stack and applied AI engineer, Claude Certified Architect (CCA-F) and published Tamil poet in Bengaluru.',
    url: 'https://www.ajithkumarr.com/about',
    type: 'profile',
    images: [{ url: '/opengraph-image.jpg', width: 1200, height: 630, alt: 'Ajithkumar R' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/twitter-image.jpg'],
  },
};

export default function About() {
  const profileLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': 'https://www.ajithkumarr.com/about#profile',
    url: 'https://www.ajithkumarr.com/about',
    name: 'About Ajithkumar R',
    mainEntity: {
      '@type': 'Person',
      '@id': 'https://www.ajithkumarr.com/#ajithkumar',
    },
  };
  return (
    <>
      <SectionBreadcrumb path="/about" name="About" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(profileLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqPageJsonLd()) }}
      />
      <AboutClient />
      <section aria-labelledby="experience" className="max-w-4xl mx-auto px-6 pb-4">
        <h2 id="experience" className="text-2xl md:text-3xl font-playfair font-bold text-foreground mb-6 border-t border-border-color pt-10">
          Experience
        </h2>
        <ol className="space-y-4">
          {EXPERIENCE.map((e) => (
            <li key={`${e.org}-${e.start}`} className="modern-card rounded-xl p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-semibold text-foreground">
                  {e.role} · <span className="text-accent-primary">{e.org}</span>
                </h3>
                <p className="text-sm text-secondary">
                  <time dateTime={e.start}>{formatMonth(e.start)}</time> –{' '}
                  {e.end ? <time dateTime={e.end}>{formatMonth(e.end)}</time> : 'Present'}
                </p>
              </div>
              <p className="text-sm text-secondary mt-1">{e.type} · {e.place}</p>
              {e.summary && <p className="mt-2 text-secondary leading-relaxed">{e.summary}</p>}
            </li>
          ))}
        </ol>
      </section>
      {/* Answer-first facts, server-rendered so crawlers and AI answer engines read them without JS. */}
      <section aria-labelledby="quick-answers" className="max-w-4xl mx-auto px-6 pb-16">
        <h2 id="quick-answers" className="text-2xl md:text-3xl font-playfair font-bold text-foreground mb-6 border-t border-border-color pt-10">
          Quick answers
        </h2>
        <dl className="space-y-5">
          {PROFILE_FAQ.map(({ q, a }) => (
            <div key={q} className="modern-card rounded-xl p-5">
              <dt className="font-semibold text-foreground">{q}</dt>
              <dd className="mt-2 text-secondary leading-relaxed">{a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
