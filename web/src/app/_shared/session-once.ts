import { NOBODY, parseSession, type SessionSummary } from '@/lib/session';

/** Browser event sent after an in-page sign-in changes the session. */
export const SESSION_REFRESH_EVENT = 'ayahspring:session-refresh';

/**
 * Who is signed in, asked once for each page that is loaded.
 *
 * The masthead asked `/api/session` by itself. The policy pop-up needs the
 * same answer, and a second request for it on every page would be paid by every
 * visitor. So the question is asked once, and whoever needs the answer waits
 * for the same one.
 *
 * A request that fails, or an answer that is not one, is "nobody": the header
 * stays as the server drew it and the notice says nothing.
 */
let asked: Promise<SessionSummary> | null = null;

type SessionOnceOptions = { nativeBridge?: boolean };

export function sessionOnce(options: SessionOnceOptions = {}): Promise<SessionSummary> {
  asked ??= (async () => {
    try {
      const response = await fetch('/api/session', {
        cache: 'no-store',
        ...(options.nativeBridge ? { headers: { 'x-ayahspring-native-bridge': '1' } } : {}),
      });
      if (!response.ok) return NOBODY;
      return parseSession(await response.json());
    } catch {
      return NOBODY;
    }
  })();
  return asked;
}

/** Forget the page's cached answer and let mounted readers refresh. */
export function refreshSessionOnce(options: SessionOnceOptions = {}): Promise<SessionSummary> {
  asked = null;
  // Create the marked request before notifying listeners; they reuse this
  // promise instead of racing an unmarked `/api/session` request.
  const answer = sessionOnce(options);
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(SESSION_REFRESH_EVENT));
  return answer;
}
