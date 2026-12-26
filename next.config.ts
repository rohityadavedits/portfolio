import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      { source: "/admin/sign-in", destination: "/admin", permanent: false },
      { source: "/admin/forgot-password", destination: "/admin?forgot=1", permanent: false },
      { source: "/admin/reset-password", destination: "/admin", permanent: false },
      { source: "/admin/portfolio", destination: "/admin", permanent: false },
    ];
  },
  async headers() {
    return [{
      source: "/admin/:path*",
      headers: [{ key: "Referrer-Policy", value: "no-referrer" }],
    }];
  },
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
