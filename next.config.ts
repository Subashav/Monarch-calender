import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Security headers via middleware alternative
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "geolocation=(), microphone=(), camera=()",
          },
        ],
      },
    ];
  },

  // Cache static assets
  onDemandEntries: {
    maxInactiveAge: 60 * 1000,
    pagesBufferLength: 5,
  },

  // Image optimization
  images: {
    unoptimized: false,
    dangerouslyAllowSVG: false,
  },

  // Compression
  compress: true,

  // Production source maps (optional - set to false to reduce bundle size)
  productionBrowserSourceMaps: false,
};

export default nextConfig;
