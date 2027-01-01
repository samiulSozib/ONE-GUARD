import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
    domains: ['ogs.api.v1.1guardsecurity.com', 'cms.1guardsecurity.com', 'ogs.samiulbashar.site', 'localhost', '127.0.0.1'],
    // If you're using Next.js 13+ you might want to use remotePatterns instead:
    // remotePatterns: [
    //   {
    //     protocol: 'https',
    //     hostname: 'ogs.api.v1.1guardsecurity.com',
    //     port: '',
    //     pathname: '/storage/uploads/**',
    //   },
    // ],
  },
};

export default nextConfig;
