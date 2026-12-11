import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Several lockfiles exist above this folder on the dev machine; pin the root to the project.
  outputFileTracingRoot: process.cwd(),
  images: { formats: ["image/avif", "image/webp"] },
  // Old case-study URLs from the previous version of the site.
  async redirects() {
    return [
      { source: "/work/enterprise-infrastructure", destination: "/projects/enterprise-it-operations", permanent: true },
      { source: "/work/odoo-13-to-19-migration", destination: "/projects/odoo-migration", permanent: true },
      { source: "/work/:slug", destination: "/projects/:slug", permanent: true },
      { source: "/beyond", destination: "/talent", permanent: true },
      { source: "/Dolgion_Oldokh_Resume_2026.pdf", destination: "/Dolgion_CV.pdf", permanent: false },
      { source: "/Dolgion_Oldokh_CV.pdf", destination: "/Dolgion_CV.pdf", permanent: false },
      { source: "/Dolgion_International_CV_Final_v3.pdf", destination: "/Dolgion_CV.pdf", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
