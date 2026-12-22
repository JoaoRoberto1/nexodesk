import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep E2E compilation separate from the developer's running preview.
  distDir: process.env.NEXODESK_E2E === "1" ? ".next-e2e" : ".next",
  ...(process.env.NEXODESK_E2E_TSCONFIG
    ? { typescript: { tsconfigPath: process.env.NEXODESK_E2E_TSCONFIG } }
    : {}),
  // E2E uses `next start`; deployed builds keep their standalone package.
  output: process.env.NEXODESK_E2E === "1" ? undefined : "standalone",
  // Lets phones on the local network load dev assets and HMR (192.168.x.x).
  allowedDevOrigins: ["192.168.*.*"],
  serverExternalPackages: ["@react-pdf/renderer"],
  experimental: {
    globalNotFound: true,
    serverActions: {
      // Up to 5 images at 5MB each, plus multipart overhead.
      bodySizeLimit: "40mb",
    },
  },
};

export default nextConfig;
