import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allow remote images if you swap product placeholders for CDN/Shopify/Cloudinary URLs.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
