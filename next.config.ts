import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: import.meta.dirname },
  devIndicators: false,
  images: {
    qualities: [60, 75, 85],
    deviceSizes: [360, 430, 640, 828, 1080, 1440, 1920],
  },
};

export default nextConfig;
