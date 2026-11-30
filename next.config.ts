import type { NextConfig } from "next";
import { CARD_FONT_FILES } from "./src/components/social/font-files";

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  poweredByHeader: false,
  // The share cards read their fonts by a path built at runtime, which the
  // file tracer cannot follow, so the functions that draw them would ship
  // without the files.
  outputFileTracingIncludes: Object.fromEntries(
    ["/opengraph-image/*", "/twitter-image"].map((route) => [route, CARD_FONT_FILES.map(({ path }) => `./${path}`)]),
  ),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/(.*)", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
