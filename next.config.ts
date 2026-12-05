import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Keep PDF.js as a Node.js package so its runtime worker import resolves
  // from node_modules instead of a generated .next server chunk.
  serverExternalPackages: ["pdfjs-dist"],
  // PDF.js loads its worker dynamically; include it in the API route trace.
  outputFileTracingIncludes: {
    "/api/health-checker/analyze": [
      "./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs",
      "./node_modules/pdfjs-dist/standard_fonts/**/*",
    ],
  },
};

export default nextConfig;
