import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // Everything except static assets and images, the font files under /fonts,
    // and the generic offline-downloads shell/worker assets: these files contain
    // no user data and must be reachable without a session refresh.
    '/((?!_next/static|_next/image|fonts/|favicon.ico|sw\\.js$|offline-downloads\\.(?:html|css|js)$|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
