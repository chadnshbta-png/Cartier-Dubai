/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Frames and product imagery are served straight from /public.
  // We deliberately bypass next/image optimization for the canvas
  // sequences (we load raw frames into <canvas> ourselves).
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
