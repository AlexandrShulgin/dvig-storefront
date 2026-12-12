import type { NextConfig } from "next";
const isProd = process.env.NODE_ENV === 'production';
const useCdn = process.env.USE_CDN === 'true';
const cdnDomain = `https://cdn.${process.env.NEXT_PUBLIC_HOSTNAME || 'dvig.ru'}`;

const imageHosts = [...new Set([
  "dvig.su",
  "dvig.ru",
  process.env.NEXT_PUBLIC_HOSTNAME || "dvig.su",
])];

const nextConfig: NextConfig = {
  output: 'standalone',
  skipTrailingSlashRedirect: true,
  reactCompiler: true,
  allowedDevOrigins: process.env.NODE_ENV === 'development'
    ? [process.env.NEXT_PUBLIC_HOSTNAME || 'dvig.test']
    : undefined,
  turbopack: {},
  assetPrefix: (isProd && useCdn) ? cdnDomain : undefined,
  images: {
    unoptimized: true,
    remotePatterns: imageHosts.flatMap((host) => [
      { protocol: 'https', hostname: `cdn.${host}` },
      { protocol: 'https', hostname: `s3.${host}` },
    ]),
  },
  async headers() {
    return [
      {
        source: '/media/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=2592000, stale-while-revalidate=86400',
          },
        ],
      },
    ];
  },
  async rewrites() {
    const backendHost = `https://${process.env.NEXT_PUBLIC_HOSTNAME || 'dvig.su'}`;
    if (process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true') {
      return [];
    }
    return [
      {
        source: '/api/:path*/',
        destination: `${backendHost}/api/:path*/`,
      },
      {
        source: '/api/:path*',
        destination: `${backendHost}/api/:path*`,
      },
      {
        source: '/media/:path*',
        destination: `${backendHost}/media/:path*`,
      },
      {
        source: '/manifest.json',
        destination: `${backendHost}/manifest.json`,
      },
      {
        source: '/manifest.webmanifest',
        destination: `${backendHost}/manifest.webmanifest`,
      },
      {
        source: '/robots.txt',
        destination: `${backendHost}/robots.txt`,
      },
      {
        source: '/sitemap.xml',
        destination: `${backendHost}/sitemap.xml`,
      },
      {
        source: '/sitemap-:name.xml',
        destination: `${backendHost}/sitemap-:name.xml`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/used',
        destination: '/catalog',
        permanent: true,
      },
      {
        source: '/used/:path*',
        destination: '/catalog/:path*',
        permanent: true,
      },
      {
        source: '/parts',
        destination: '/zapchasti',
        permanent: true,
      },
      {
        source: '/catalog/zapchasti',
        destination: '/zapchasti',
        permanent: true,
      },
      {
        source: '/catalog/rashodniki',
        destination: '/rashodniki',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
