import type { NextConfig } from 'next';

/**
 * Add only policy directives that do not disturb the app's framework scripts.
 * A production response is embeddable by this origin only. The local preview
 * parent is an Arena-controlled origin that is not available to this config,
 * so development intentionally omits frame-ancestors rather than breaking the
 * preview or allowing an invented allowlist.
 */
export function securityContentPolicy(environment: string | undefined = process.env.NODE_ENV): string {
  const directives = ["object-src 'none'", "base-uri 'self'"];
  if (environment === 'production') directives.unshift("frame-ancestors 'self'");
  return directives.join('; ');
}

const nextConfig: NextConfig = {
  // Synthetic route smokes isolate their build output from an open live preview.
  distDir: process.env.AYAHSPRING_NEXT_DIST_DIR ?? '.next',
  typescript: {
    tsconfigPath: process.env.AYAHSPRING_NEXT_TSCONFIG_PATH ?? 'tsconfig.json',
  },
  // The framework-free learning domain is a local workspace consumed by both
  // the Next.js and Expo applications.
  transpilePackages: ['@ayahspring/learning-core'],
  // The sandbox preview is served from a host we do not control, so the dev
  // server must not restrict by origin.
  allowedDevOrigins: ['*.e2b.app'],
  poweredByHeader: false,
  // Keep a narrow CSP now; scripts remain unconstrained until the app can
  // supply nonces for Next's generated and inline bootstrap scripts.
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Content-Security-Policy', value: securityContentPolicy() },
        // One year on this host only. No includeSubDomains/preload: preview and
        // operator-controlled sibling hosts have separate lifecycle decisions.
        { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
      ],
    }];
  },
};

export default nextConfig;
