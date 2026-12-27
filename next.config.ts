import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Codespaces forwards requests with a different origin, which Next.js would
  // otherwise reject when a form is saved.
  ...(process.env.CODESPACES && {
    experimental: {
      serverActions: {
        allowedOrigins: ["localhost:3000", "*.app.github.dev"],
      },
    },
  }),
  cacheComponents: true,
  partialPrefetching: true,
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
