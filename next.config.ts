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
