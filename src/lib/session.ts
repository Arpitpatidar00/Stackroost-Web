'use client';

import { useEffect, useState } from 'react';
import { api } from './api';
import type { Me } from './types';

export type Session =
  { state: 'loading' } | { state: 'anonymous' } | { state: 'signed-in'; me: Me['account'] };

let cached: Promise<Session> | null = null;

const load = () =>
  (cached ??= api<Me>('/v1/auth/me').then(
    (me): Session => ({ state: 'signed-in', me: me.account }),
    (): Session => ({ state: 'anonymous' })
  ));

/** Forget the cached session (after sign-out or account deletion). */
export const resetSession = () => {
  cached = null;
};

export function useSession(): Session {
  const [session, setSession] = useState<Session>({ state: 'loading' });
  useEffect(() => {
    let live = true;
    void load().then((s) => live && setSession(s));
    return () => {
      live = false;
    };
  }, []);
  return session;
}
