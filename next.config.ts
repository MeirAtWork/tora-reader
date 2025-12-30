import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  basePath: '/tora-reader',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
