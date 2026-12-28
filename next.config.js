/** @type {import('next').NextConfig} */
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src 'self' https://fonts.gstatic.com data:;
  img-src 'self' data: blob: https:;
  media-src 'self' https: blob:;
  frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://www.instagram.com https://challenges.cloudflare.com;
  connect-src 'self' https: https://generativelanguage.googleapis.com;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'self';
  upgrade-insecure-requests;
`.replace(/\s{2,}/g, ' ').trim();

const nextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: false,
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      // Only your own Cloudinary account + the fallback demo/CDN hosts are allowed
      // (previously "**" let anyone use /_next/image as an open image proxy).
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/nidk4xo1/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'i.ibb.co',
      },
    ],
  },
  webpack: (config, { isServer }) => {
    // Prevent client-side bundles from trying to resolve Node.js native packages
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        child_process: false,
        dns: false,
        path: false,
        os: false,
        stream: false,
        http: false,
        https: false,
        zlib: false,
      };
    }
    return config;
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.tauheedtextile.pk' }],
        destination: 'https://tauheedtextile.pk/:path*',
        statusCode: 301,
      },
      {
        source: '/shop',
        has: [{ type: 'query', key: 'category', value: '(?<slug>[a-z0-9-]+)' }],
        destination: '/collections/:slug',
        statusCode: 301,
      },
      {
        source: '/shop',
        has: [{ type: 'query', key: 'isNewArrival', value: 'true' }],
        destination: '/collections/new-arrivals',
        statusCode: 301,
      },
      {
        source: '/shop',
        has: [{ type: 'query', key: 'isBestSeller', value: 'true' }],
        destination: '/collections/bestsellers',
        statusCode: 301,
      },
      {
        source: '/shop',
        has: [{ type: 'query', key: 'isFeatured', value: 'true' }],
        destination: '/collections/featured',
        statusCode: 301,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self)',
          },
          {
            key: 'Content-Security-Policy',
            value: cspHeader,
          },
        ],
      },
      {
        source: '/:all*(svg|jpg|jpeg|png|webp|avif|mp4|webm|woff|woff2)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
