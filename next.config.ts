import type { NextConfig } from "next";

// Headers sent with every response. The full Content Security Policy comes
// with the hardening milestone; these are the ones that cost nothing now.
const securityHeaders = [
  // No other site may show StaffHub inside a frame.
  { key: "X-Frame-Options", value: "DENY" },
  // The browser must not guess a file's type.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Never tell another site which StaffHub address a person came from.
  // Emailed links carry a one-time token in the address.
  { key: "Referrer-Policy", value: "no-referrer" },
  // StaffHub uses none of these device features.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  // Search engines must not list anything, including files that are not pages.
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  cacheComponents: true,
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
