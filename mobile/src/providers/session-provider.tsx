import { createContext, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import type { Session } from '@supabase/supabase-js';

import { recordPendingSignupAgreement } from '@/lib/record-policy-agreement';
import { createNativeSupabaseClient, type NativeSupabase } from '@/lib/supabase';

type SessionContextValue = {
  client: NativeSupabase | null;
  configured: boolean;
  ready: boolean;
  session: Session | null;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: PropsWithChildren) {
  const client = useMemo(() => createNativeSupabaseClient(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(client === null);
  const agreementSyncing = useRef(new Set<string>());

  useEffect(() => {
    if (!client) {
      setReady(true);
      return;
    }

    let mounted = true;
    function syncAgreement(userId: string) {
      if (!client || agreementSyncing.current.has(userId)) return;
      agreementSyncing.current.add(userId);
      // Defer the RPC until after Supabase finishes notifying auth listeners.
      void Promise.resolve()
        .then(() => recordPendingSignupAgreement(client, userId))
        .catch(() => 'unconfirmed' as const)
        .finally(() => agreementSyncing.current.delete(userId));
    }

    const { data: { subscription } } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setReady(true);
      if (nextSession) syncAgreement(nextSession.user.id);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [client]);

  const value = useMemo(
    () => ({ client, configured: client !== null, ready, session }),
    [client, ready, session],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession must be used inside SessionProvider.');
  return value;
}
