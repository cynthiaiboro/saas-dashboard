import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Disabled: this app is an authenticated dashboard, so nearly every page
  // reads the session/DB and is inherently dynamic -- cacheComponents is
  // built for mostly-static pages with islands of dynamic data.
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
