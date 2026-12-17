import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHostname = supabaseUrl ? new URL(supabaseUrl).hostname : undefined;
const cloudinaryCloudName = process.env.CLOUDINARY_CLOUD_NAME;

const remotePatterns: NonNullable<NonNullable<NextConfig["images"]>["remotePatterns"]> = [];

if (supabaseHostname) {
  remotePatterns.push(
    {
      protocol: "https",
      hostname: supabaseHostname,
      pathname: "/storage/v1/object/public/professional-photos/**",
    },
    {
      protocol: "https",
      hostname: supabaseHostname,
      pathname: "/storage/v1/object/public/proof-images/**",
    },
    {
      protocol: "https",
      hostname: supabaseHostname,
      pathname: "/storage/v1/object/public/company-images/**",
    },
  );
}

remotePatterns.push({
  protocol: "https",
  hostname: "res.cloudinary.com",
  pathname: cloudinaryCloudName ? `/${cloudinaryCloudName}/**` : "/**",
});

const sharedConfig: NextConfig = {
  async rewrites() {
    return process.env.KAMKER_MAINTENANCE === "true"
      ? { beforeFiles: [{
          source: "/:path((?!admin(?:/|$)|_next(?:/|$)|maintenance(?:/|$)).*)",
          destination: "/maintenance",
        }], afterFiles: [], fallback: [] }
      : [];
  },
  async redirects() {
    return [
      // www.kamker.com served a full duplicate of the site; send it to the main domain.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.kamker.com" }],
        destination: "https://kamker.com/:path*",
        permanent: true,
      },
      // Browsers and crawlers request /favicon.ico, which did not exist (404).
      { source: "/favicon.ico", destination: "/app-icon-192.png", permanent: true },
      { source: "/add-provider", destination: "/register/professional", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/terms-of-service", destination: "/terms", permanent: true },
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
    },
  },
  images: {
    remotePatterns,
  },
};

export default function nextConfig(phase: string): NextConfig {
  return {
    ...sharedConfig,
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  };
}
