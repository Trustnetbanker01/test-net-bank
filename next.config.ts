import type { NextConfig } from "next";
import path from "node:path";

const isProd = process.env.NODE_ENV === "production";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  {
    key: "Content-Security-Policy",
    value: [
      ...(isProd ? ["upgrade-insecure-requests"] : []),
      "default-src 'self' http: https: data: blob: 'unsafe-inline' 'unsafe-eval'",
      "connect-src 'self' http: https: ws: wss:",
      "img-src 'self' https: data: blob:",
      "frame-src 'self' https:",
    ].join("; "),
  },
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    agentUpgrade: "security",
  },
  outputFileTracingRoot: path.join(process.cwd()),
  outputFileTracingIncludes: {
    "/api/i18n/[locale]": ["./src/i18n/cache/**/*", "./data/i18n-cache/**/*"],
    "/api/i18n/extra/[locale]": ["./src/i18n/cache/**/*", "./data/i18n-cache/**/*"],
  },
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://localhost:3000",
    "https://127.0.0.1:3000",
  ],
  devIndicators: false,
  async redirects() {
    return [{ source: "/apply", destination: "/register", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;