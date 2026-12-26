import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import type { Session } from '@supabase/supabase-js';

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

  useEffect(() => {
    if (!client) {
      setReady(true);
      return;
    }

    let mounted = true;
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setReady(true);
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
