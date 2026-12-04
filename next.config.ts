import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The brain, companions and skills are read with fs at run time, so file tracing cannot see
  // them: ship them with every server function (needed on Vercel).
  outputFileTracingIncludes: {
    "/**": ["./brain/**/*", "./companions/**/*", "./skills/**/*"],
  },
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
