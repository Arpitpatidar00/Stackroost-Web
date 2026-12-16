'use client';

import { useEffect, useState } from 'react';
import { ApiError, api } from './api';
import type { Me } from './types';

export type Session =
  { state: 'loading' } | { state: 'anonymous' } | { state: 'signed-in'; me: Me['account'] };

let cached: Promise<Session> | null = null;

/** Waits before asking again after a failure that wasn't "signed out". */
const RETRY_MS = [500, 1500, 3000];

/**
 * Only the API saying 401 means signed out. A dropped connection, a server error, or a request
 * cut off by leaving the page is asked again; treating those as signed out would send a
 * signed-in person to the sign-in page. After the last try, the page goes on as signed out.
 */
async function fetchSession(): Promise<Session> {
  for (let attempt = 0; ; attempt++) {
    try {
      const me = await api<Me>('/v1/auth/me');
      return { state: 'signed-in', me: me.account };
    } catch (e) {
      const signedOut = e instanceof ApiError && e.status === 401;
      if (signedOut || attempt >= RETRY_MS.length) return { state: 'anonymous' };
      await new Promise((resolve) => setTimeout(resolve, RETRY_MS[attempt]));
    }
  }
}

const load = () => (cached ??= fetchSession());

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
