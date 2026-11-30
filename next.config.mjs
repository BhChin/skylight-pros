/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Production runs on Cloudflare: we ship our own AVIF/WebP pipeline (scripts/optimize-images.mjs)
  images: { unoptimized: true },
  poweredByHeader: false,
};
export default nextConfig;
