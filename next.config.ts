import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
<<<<<<< HEAD
  // Image uploads go through server actions: 4 MB per submit (Vercel's request limit).
  experimental: { serverActions: { bodySizeLimit: '5mb' } },
=======
  // Allow next/image to load files from Vercel Blob.
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }],
  },
  // Server actions accept uploads. Vercel itself caps request bodies at ~4.5 MB.
  experimental: { serverActions: { bodySizeLimit: '4.5mb' } },
>>>>>>> 24de05156a0b32c53d62c0cf60f523e73edbe2ad
};

export default nextConfig;
