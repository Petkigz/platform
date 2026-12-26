import type { MetadataRoute } from 'next';

/**
 * What Android and Chrome read when someone adds the site to a home screen.
 *
 * The app has one narrow service-worker fallback: when `learning.offline` is
 * enabled on an authenticated `/downloads` visit, a generic local shell is
 * cached and used only if a later `/downloads` navigation cannot reach the
 * server. No other route or app-shell assets are claimed to work offline;
 * `display: 'standalone'` alone still opens the browser's offline page without
 * a connection. A manifest that promised general offline support would be the
 * same kind of claim the About page had to have removed.
 *
 * The colours are the design tokens, repeated here because a manifest is JSON
 * consumed by the operating system, not CSS.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AyahSpring',
    short_name: 'AyahSpring',
    description:
      'Islamic learning for children and adults, worldwide. Taught by qualified teachers.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0b6b3a',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
