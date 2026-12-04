import type { NextConfig } from "next";

// Set only by `npm run export:static`. Default `next build` / `next start` leave this unset.
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  // These headers apply to the Node server. Static export cannot emit them.
  ...(staticExport
    ? {}
    : {
        async headers() {
          return [
            {
              source: "/dromadmin",
              headers: [
                { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
                { key: "Referrer-Policy", value: "no-referrer" },
                { key: "X-Frame-Options", value: "DENY" },
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Cache-Control", value: "no-store" },
              ],
            },
            {
              source: "/api/admin/:path*",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Referrer-Policy", value: "no-referrer" },
                { key: "X-Frame-Options", value: "DENY" },
                { key: "Cache-Control", value: "no-store" },
              ],
            },
          ];
        },
      }),
  images: {
    qualities: [75, 100],
    // The image optimizer needs a Node server. Static hosting serves the files as they are.
    ...(staticExport ? { unoptimized: true } : {}),
  },
  // Ordinary hosts serve `/about/index.html`. Cache Components turns on PPR, which
  // this Next version refuses while writing an export. `"use cache"` stays on so
  // the published site file can still be read at build time.
  ...(staticExport
    ? {
        output: "export" as const,
        trailingSlash: true,
        experimental: { useCache: true },
      }
    : {}),
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
  turbopack: {
    resolveAlias: {
      "./identity.dev.js": "./cursor/identity.dev.ts",
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
