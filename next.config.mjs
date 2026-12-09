/** @type {import('next').NextConfig} */
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['mongoose', '@napi-rs/canvas'],
  // The OG card route reads its bundled OFL fonts at runtime; make sure they ship with the function.
  outputFileTracingIncludes: {
    '/quill/[quill_id]/opengraph-image': ['./src/lib/og/fonts/**'],
  },
  
  // Experimental features for better performance and Unicode support
  experimental: {
    optimizePackageImports: [
      '@/components', 
      '@/lib', 
      'lucide-react', 
      'next/image'
    ],
    // Enable better Unicode URL handling
    urlImports: ['https://'],
  },

  // Better Unicode and international URL support
  i18n: undefined, // Disable i18n to allow Unicode slugs
  
  // URL handling configuration
  async rewrites() {
    return [
      // Ensure proper handling of encoded URLs
      {
        source: '/quill/:slug*',
        destination: '/quill/:slug*',
      },
    ];
  },

  // Image optimization for better Core Web Vitals
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 90], // every quality={} used in src must be listed (Next 16)
    loader: 'default',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**'
      }
    ],
    minimumCacheTTL: 60 * 60 * 24 * 365, // 1 year
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;"
  },

  // Headers for SEO and performance
  headers: async () => [
    {
      source: '/api/:path*',
      headers: [
        {
          key: 'X-Robots-Tag',
          value: 'noindex, nofollow'
        }
      ]
    },
    {
      // Old clients must always be able to fetch the self-destructing worker.
      source: '/sw.js',
      headers: [
        { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }
      ]
    },
    {
      source: '/_next/static/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable'
        }
      ]
    },
    {
      source: '/images/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable'
        }
      ]
    },
    {
      source: '/:path*',
      headers: [
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=31536000; includeSubDomains; preload'
        },
        {
          key: 'Content-Security-Policy',
          value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://va.vercel-scripts.com https://checkout.razorpay.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self' https: wss:; frame-src 'self' https://www.youtube.com https://www.google.com https://api.razorpay.com; frame-ancestors 'self';"
        },
        {
          key: 'X-Frame-Options',
          value: 'SAMEORIGIN'
        },
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff'
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-origin-when-cross-origin'
        },
        {
          key: 'Permissions-Policy',
          value: 'camera=(), microphone=(), geolocation=(), payment=(self "https://api.razorpay.com")'
        }
      ]
    }
  ],

  // Redirects for SEO and URL consistency
  redirects: async () => [
    // An old sitemap address was submitted to Search Console ("Couldn't fetch"); send it to the real one.
    { source: '/api/sitemap', destination: '/sitemap.xml', permanent: true },
    { source: '/sitemap', destination: '/sitemap.xml', permanent: true },
    // Redirect non-www to www for SEO consistency
    {
      source: '/:path*',
      has: [
        {
          type: 'host',
          value: 'ajithkumarr.com',
        },
      ],
      destination: 'https://www.ajithkumarr.com/:path*',
      permanent: true,
    },
    {
      source: '/:path*',
      has: [
        {
          type: 'host',
          value: 'ajithkumar.com',
        },
      ],
      destination: 'https://www.ajithkumarr.com/:path*',
      permanent: true,
    },
    {
      source: '/:path*',
      has: [
        {
          type: 'host',
          value: 'www.ajithkumar.com',
        },
      ],
      destination: 'https://www.ajithkumarr.com/:path*',
      permanent: true,
    }
  ],

  // Webpack optimizations (SIMPLIFIED)
  webpack: (config, { isServer }) => {
    // Optimize bundle size
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        url: false,
        zlib: false,
        http: false,
        https: false,
        assert: false,
        os: false,
        path: false
      };
    }

    return config;
  },

  // Environment variables
  env: {
    SITE_URL: process.env.SITE_URL || 'https://www.ajithkumarr.com',
    AUTHOR_NAME: 'Ajithkumar R',
    SITE_NAME: 'Ajithkumar R — Tamil Writer, Poet, Lyricist & Full Stack Developer'
  },

  // Compiler options (SIMPLIFIED)
  compiler: {
    // Remove console logs in production
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn']
    } : false,
  },
  
  // Trailing slash consistency for SEO
  trailingSlash: false,
  
  // Generate ETags for better caching
  generateEtags: true,
  
  // Compress responses
  compress: true,
  
  // Power by header
  poweredByHeader: false
};

export default nextConfig;