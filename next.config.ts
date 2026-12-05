import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Vercel caps request bodies at ~4.5 MB.
  experimental: { serverActions: { bodySizeLimit: '4.5mb' } },
};

export default nextConfig;
