import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "192.168.137.219",
    "192.168.85.1",
    "localhost",
    "127.0.0.1",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  async redirects() {
    return [
      { source: "/admin", destination: "/dashboard", permanent: true },
      { source: "/admin/orders", destination: "/orders", permanent: true },
      { source: "/admin/inventory", destination: "/inventory", permanent: true },
      { source: "/admin/procurement", destination: "/procurement", permanent: true },
      { source: "/admin/menu", destination: "/menu-admin", permanent: true },
      { source: "/admin/staff", destination: "/staff", permanent: true },
      { source: "/admin/analytics", destination: "/reports", permanent: true },
      { source: "/admin/settings", destination: "/settings", permanent: true },
    ];
  },
};

export default nextConfig;
