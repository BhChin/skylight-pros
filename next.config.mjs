/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Production runs on Cloudflare: we ship our own AVIF/WebP pipeline (scripts/optimize-images.mjs)
  images: { unoptimized: true },
  poweredByHeader: false,
  // dev uses its own folder so `next build` can run while `next dev` is up
  distDir: process.env.NEXT_DIST_DIR || '.next',
};
export default nextConfig;
