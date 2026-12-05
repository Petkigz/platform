import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The sandbox preview is served from a host we do not control, so the dev
  // server must not restrict by origin.
  allowedDevOrigins: ['*.e2b.app'],
  poweredByHeader: false,
  // Arena embeds previews cross-origin; add a frame policy only after its
  // embedding origin is known, or X-Frame-Options/frame-ancestors may break it.
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        // One year on this host only. No includeSubDomains/preload: preview and
        // operator-controlled sibling hosts have separate lifecycle decisions.
        { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
      ],
    }];
  },
};

export default nextConfig;
