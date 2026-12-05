import React from 'react';
import { safeJsonLd } from '@/lib/content-contract/structured-data';
import AboutClient from './AboutClient';

export const metadata = {
  title: { absolute: 'About Ajithkumar R — Tamil Writer, Poet, Screenwriter, Filmmaker & Developer' },
  description:
    'Authoritative biography of Ajithkumar R — Published Tamil author of 5 poetry books, screenwriter, independent filmmaker, Claude Certified Architect (CCA-F), and Full Stack Developer based in Bengaluru, India.',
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
    title: 'About Ajithkumar R — Tamil Writer, Poet, Screenwriter, Filmmaker & Developer',
    description:
      'Authoritative biography of Ajithkumar R — Published Tamil author of 5 poetry books, screenwriter, independent filmmaker, Claude Certified Architect (CCA-F), and Full Stack Developer based in Bengaluru, India.',
    url: 'https://www.ajithkumarr.com/about',
    type: 'profile'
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(profileLd) }}
      />
      <AboutClient />
    </>
  );
}
