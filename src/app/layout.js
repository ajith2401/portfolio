import { safeJsonLd } from '@/lib/content-contract/structured-data';
// src/app/layout.js
import { getSiteUrl } from "@/lib/public/site.js";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/themeProvider";
import { Great_Vibes, Playfair_Display, Merriweather, DM_Sans, Work_Sans } from 'next/font/google';
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundVectors from "@/components/layout/BackgroundVectors";
import { Toaster } from 'react-hot-toast';
import { SpeedInsights } from "@vercel/speed-insights/next"
import OfflineNotice from "@/components/ui/OfflineNotice";
import { Providers } from "./providers";
import { Analytics } from "@vercel/analytics/react"
import ReduxProvider from '@/components/providers/ReduxProvider'
import SubscriptionModal from "@/components/ui/form/SubscriptionModal";
// Initialize the fonts
const merriweather = Merriweather({
  subsets: ['latin'],
  variable: '--font-merriweather',
  weight: ['300', '400', '700', '900'],
  display: 'swap',
});


const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const workSans = Work_Sans({
  subsets: ['latin'],
  variable: '--font-work-sans',
  display: 'swap',
});

const greatVibes = Great_Vibes({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-great-vibes',
  display: 'swap', 
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});


export const metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Ajithkumar R — Full-Stack & Applied AI Engineer, Tamil Writer & Filmmaker",
    template: "%s | Ajithkumar R"
  },
  description: "Ajithkumar R is a Bengaluru-based full-stack and applied AI engineer and Anthropic Claude Certified Architect (CCA-F) who builds web apps, APIs and AI-powered tools with Next.js, Node.js and Claude. Also a published Tamil poet (5 books), screenwriter and filmmaker.",
  keywords: [
    "Ajithkumar R",
    "Ajithkumar writer",
    "Ajith Kumar writer",
    "Ajith Tamil writer",
    "Ajithkumar poet",
    "Ajith Kumar poet",
    "Ajith Tamil poet",
    "Ajithkumar screenwriter",
    "Ajith Kumar screenwriter",
    "Ajith screenplay writer",
    "Tamil screenplay writer Ajithkumar",
    "Ajithkumar filmmaker",
    "Ajith filmmaker",
    "Ajith Kumar filmmaker",
    "Ajithkumar director",
    "Tamil filmmaker Ajithkumar",
    "Ajithkumar lyricist",
    "Tamil poetry books",
    "அஜித்குமார் எழுத்தாளர்",
    "அஜித்குமார் கவிஞர்",
    "தமிழ் எழுத்தாளர் அஜித்குமார்",
    "அஜித்குமார் திரைக்கதை எழுத்தாளர்",
    "அஜித்குமார் இயக்குநர்",
    "Ajithkumar full stack developer",
    "Ajithkumar Claude architect"
  ],
  authors: [{ 
    name: "Ajithkumar R",
    url: "https://www.ajithkumarr.com"
  }],
  creator: "Ajithkumar R",
  publisher: "Ajithkumar R",
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png' },
    ],
  },
  openGraph: {
    title: "Ajithkumar R — Full-Stack & Applied AI Engineer, Tamil Writer & Filmmaker",
    description: "Ajithkumar R is a Bengaluru-based full-stack and applied AI engineer and Anthropic Claude Certified Architect (CCA-F) who builds web apps, APIs and AI-powered tools with Next.js, Node.js and Claude. Also a published Tamil poet (5 books), screenwriter and filmmaker.",
    url: "https://www.ajithkumarr.com",
    siteName: "Ajithkumar R",
    images: [
      {
        url: "/opengraph-image.jpg",
        width: 1200,
        height: 630,
        alt: "Ajithkumar R — Full-Stack & Applied AI Engineer, Tamil Writer & Filmmaker" 
      }
    ],
    locale: "en_US",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Ajithkumar R — Full-Stack & Applied AI Engineer, Tamil Writer & Filmmaker",
    description: "Full-stack & applied AI engineer, Claude Certified Architect (CCA-F), and published Tamil poet based in Bengaluru.",
    images: ["/twitter-image.jpg"],
    creator: "@ajithkumarr"
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1
    }
  },
  verification: {
    google: "ZQmUyyc_YFdaL87F16F0RyC5i2dRIYENA478ZwUSZx4",
  },
  category: "literature",
  other: {
    "pinterest": "nopin",
  },
};

export default function RootLayout({ children }) {
  return (
    <html 
      lang="en" 
      suppressHydrationWarning
      className={`
        ${greatVibes.variable} 
        ${playfair.variable}
        ${merriweather.variable}
        ${dmSans.variable}
        ${workSans.variable}
      `}
    >
      <head>
        {/* Apply the saved (or system) theme before first paint. ThemeProvider only sets it after
            hydration, so dark-mode readers saw a light flash on every full page load. Same keys and
            values as components/theme/themeProvider.js. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t!=='dark'&&t!=='light'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}var d=document.documentElement;d.setAttribute('data-theme',t);d.classList.add(t==='dark'?'dark-mode':'light-mode')}catch(e){}})();`,
          }}
        />
        {/* Preconnect to external domains for performance */}
        {/* Fonts are self-hosted by next/font; no third-party font or analytics origins to warm up. */}
        
        {/* DNS prefetch for better performance */}
        <link rel="dns-prefetch" href="//vercel-insights.com" />
        <link rel="dns-prefetch" href="//vitals.vercel-insights.com" />
        
        {/* Manifest, RSS, and icons */}
        <link rel="manifest" href="/manifest.json" />
        <link rel="alternate" type="application/rss+xml" title="Ajithkumar R RSS Feed" href="/api/rss" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        
        {/* Meta tags for better mobile presentation */}
        <meta name="msapplication-TileColor" content="#1e40af" />
        <meta name="application-name" content="Ajithkumar R" />
        <meta name="apple-mobile-web-app-title" content="Ajithkumar R" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="mobile-web-app-capable" content="yes" />
        
        {/* Enhanced Mobile SEO Meta Tags */}
        <meta name="format-detection" content="telephone=no" />
        <meta name="theme-color" content="#7c3aed" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#8b5cf6" media="(prefers-color-scheme: dark)" />
        <meta name="color-scheme" content="light dark" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="HandheldFriendly" content="True" />
        <meta name="MobileOptimized" content="480" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes, viewport-fit=cover" />
        
        {/* Mobile-specific optimizations */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-touch-fullscreen" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Ajithkumar" />
        
        {/* Critical CSS will be inlined */}
        <style dangerouslySetInnerHTML={{__html: `
          html { font-family: system-ui, -apple-system, sans-serif; }
          body { margin: 0; background: linear-gradient(135deg, #f0e7f6ff 0%, #ffffffff 100%, #e1b5faff 100%); }
          [data-theme='dark'] body { background: linear-gradient(135deg, #0a0f1c 0%, #1e293b 40%, #2d3748 80%, #4a5568 100%); }
        `}} />
                {/* Canonical Person schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd({
              "@context": "https://schema.org",
              "@type": "Person",
              "@id": "https://www.ajithkumarr.com/#ajithkumar",
              "name": "Ajithkumar R",
              "alternateName": [
                "Ajithkumar",
                "Ajith Kumar",
                "Ajithkumar R.",
                "அஜித்குமார்",
                "அஜித்குமார் எழுத்தாளர்",
                "அஜித்குமார் கவிஞர்",
                "அஜித்குமார் திரைக்கதை எழுத்தாளர்",
                "அஜித்குமார் இயக்குநர்"
              ],
              "givenName": "Ajithkumar",
              "familyName": "R",
              "disambiguatingDescription": "Ajithkumar R is a Bengaluru-based full-stack and applied AI engineer, and a published Tamil author of 5 poetry books, screenwriter and independent filmmaker. He is distinct from Tamil cinema actor Ajith Kumar and Malayalam film editor/director B. Ajithkumar.",
              "description": "Ajithkumar R is a full-stack and applied AI engineer and Anthropic Claude Certified Architect (CCA-F) based in Bengaluru, Karnataka, India. He builds web applications, APIs and AI-powered tools, and is also a published Tamil poet with 5 books, a screenwriter and an independent filmmaker.",
              "url": "https://www.ajithkumarr.com",
              "image": "https://res.cloudinary.com/dk5p5vrwa/image/upload/v1741809430/techblog/ujikvc0er4tebs8mps0d.jpg",
              "sameAs": [
                "https://github.com/ajith2401",
                "https://www.linkedin.com/in/ajithkumar-r-a6531a232/",
                "https://www.credly.com/org/anthropic/badge/claude-certified-architect-foundations",
                "https://claude.ajithkumarr.com/",
                "https://www.instagram.com/ajithkumarr",
                "https://www.amazon.in/Antenna-Meedhamarndha-Kakkai-Vaanawill/dp/B0DCZVKSFZ"
              ],
              "jobTitle": [
                "Full-Stack & Applied AI Engineer",
                "Claude Certified Architect",
                "Tamil Writer & Published Author",
                "Tamil Poet & Lyricist",
                "Screenwriter & Story Writer",
                "Independent Filmmaker & Director"
              ],
              "knowsAbout": [
                "Full-stack web development",
                "Applied AI and LLM application development",
                "Anthropic Claude",
                "AI agents and tool use",
                "Next.js", "React", "Node.js", "TypeScript", "MongoDB",
                "REST API design",
                "Conversational chatbots",
                "Mobile app development",
                "Tamil literature and poetry",
                "Screenwriting",
                "Independent filmmaking"
              ],
              "worksFor": { "@type": "Organization", "name": "Accel4 Inc" },
              "knowsLanguage": [
                { "@type": "Language", "name": "Tamil", "alternateName": "ta" },
                { "@type": "Language", "name": "English", "alternateName": "en" }
              ],
              "nationality": {
                "@type": "Country",
                "name": "India"
              },
              "workLocation": {
                "@type": "Place",
                "name": "Bengaluru, Karnataka, India"
              },
              "award": [
                "First Prize Winner, GovTechThon — Government Welfare Scheme Discovery Chatbot (MakkalNalamBot / SEVAI)"
              ],
              "hasCredential": [
                {
                  "@type": "EducationalOccupationalCredential",
                  "name": "Claude Certified Architect – Foundations (CCA-F)",
                  "credentialCategory": "Professional Certification",
                  "recognizedBy": {
                    "@type": "Organization",
                    "name": "Anthropic"
                  },
                  "url": "https://www.credly.com/org/anthropic/badge/claude-certified-architect-foundations"
                },
                {
                  "@type": "EducationalOccupationalCredential",
                  "name": "Published Author (5 Tamil Poetry Books)",
                  "description": "Author of 5 published Tamil poetry books exploring feminism, social justice, and human relationships"
                }
              ],
              "hasOccupation": [
                {
                  "@type": "Occupation",
                  "name": "Full-Stack & Applied AI Engineer",
                  "description": "Builds web applications, APIs and AI-powered tools with Next.js, React, Node.js, TypeScript, MongoDB and Anthropic Claude",
                  "occupationLocation": { "@type": "City", "name": "Bengaluru" }
                },
                {
                  "@type": "Occupation",
                  "name": "Tamil Writer & Poet",
                  "description": "Published author of 5 Tamil poetry books"
                },
                {
                  "@type": "Occupation",
                  "name": "Screenwriter & Independent Filmmaker",
                  "description": "Developing original Tamil screenplays and independent film treatments"
                }
              ],
              "mainEntityOfPage": "https://www.ajithkumarr.com"
            })
          }}
        />

        {/* Website organization schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": "https://www.ajithkumarr.com/#website",
              "url": "https://www.ajithkumarr.com",
              "name": "Ajithkumar R — Full-Stack & Applied AI Engineer, Tamil Writer & Filmmaker",
              "description": "Personal website of Ajithkumar R: full-stack and applied AI engineering projects and articles, plus Tamil poetry books, writing, screenplays and films.",
              "publisher": {
                "@type": "Person",
                "@id": "https://www.ajithkumarr.com/#ajithkumar"
              },
              "inLanguage": "en-US",
              "potentialAction": [{
                "@type": "SearchAction",
                "target": "https://www.ajithkumarr.com/quill?search={search_term_string}",
                "query-input": "required name=search_term_string"
              }]
            })
          }}
        />

        {/* No global BreadcrumbList: a breadcrumb is a per-page trail, emitted by the page itself (e.g. /quill/[id]). */}
      </head>
      {/*<body className={`${inter.className} antialiased min-h-screen flex flex-col`}> */}
       <body className="min-h-screen antialiased transition-colors duration-300 overflow-x-hidden">
        <ReduxProvider>
          <ThemeProvider>
          {/* Skip to main content for keyboard/screen-reader users */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-white focus:text-black focus:rounded focus:shadow-lg focus:outline-none"
          >
            Skip to main content
          </a>
          <Toaster 
            position="bottom-center"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#333',
                color: '#fff',
                borderRadius: '8px',
                padding: '12px 16px'
              },
              success: {
                iconTheme: {
                  primary: '#10B981',
                  secondary: '#FFFFFF'
                }
              }
            }}
          />

          <BackgroundVectors />
          <header>
            <Navbar />
          </header>
          <OfflineNotice />
          <main id="main-content" className="w-full" role="main" aria-label="Main content">
            <Providers>{children}</Providers>
          </main>
          <div className="w-full h-px bg-decorative-line opacity-20 my-6" role="separator" aria-hidden="true"></div>
          <Footer />
          <SubscriptionModal />

          <Analytics />
          <SpeedInsights />
        </ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  )
}