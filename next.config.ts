import type { NextConfig } from "next";

const production = process.env.NODE_ENV === "production";

// Content Security Policy: only this site, Vercel Blob images, Cloudflare Turnstile (the bot
// check) and Vercel's preview toolbar. 'unsafe-inline' is needed for Next.js's inline
// scripts and styles without a nonce; everything else external is blocked. Development is
// left without a CSP, because hot reload needs eval and websockets.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://vercel.live",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com https://vercel.live https://vercel.com",
  "font-src 'self' https://vercel.live",
  "connect-src 'self' https://challenges.cloudflare.com https://vercel.live wss://ws-us3.pusher.com",
  "frame-src https://challenges.cloudflare.com https://vercel.live",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

export const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  ...(production ? [{ key: "Content-Security-Policy", value: csp }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // Display images live in Vercel Blob (section 4 of CLAUDE.md); the archive never enters git.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
    // Served straight from Blob, never through Vercel's image optimiser (4 Dec 2026): the
    // Hobby plan's monthly optimiser allowance ran out and every /_next/image request got
    // 402 Payment Required, so the vote's swipe cards showed no pictures. Ingest already
    // stores web-ready WebP (1600 px, about 100 KB, plus 480 px thumbnails), so nothing is
    // lost, and there is no allowance left to run out.
    unoptimized: true,
  },
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
