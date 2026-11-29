import type { NextConfig } from "next";

function storagePattern() {
  try {
    const url = new URL("/storage/v1/object/public/**", process.env.NEXT_PUBLIC_SUPABASE_URL);
    return url.protocol === "https:" || url.protocol === "http:" ? [url] : [];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  outputFileTracingIncludes: { "/opengraph-image": ["./src/app/globals.css"], "/twitter-image": ["./src/app/globals.css"] },
  async redirects() {
    return [{ source: "/request-a-visit", destination: "/properties", permanent: false }];
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }, ...["/app/:path*", "/login"].map((source) => ({ source, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }))];
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com", pathname: "/photo-*" }, ...storagePattern()],
  },
  cacheComponents: true,
  partialPrefetching: true,
  experimental: { serverActions: { bodySizeLimit: 4_400_000 } },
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
