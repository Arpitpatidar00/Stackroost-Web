import { Routes } from '@/lib/routes';

/** What the Mac app puts in the `/connect` link it opens. */
export interface ConnectRequest {
  /** Where the app listens on this Mac (127.0.0.1). */
  port: number;
  /** Echoed back so the app knows the answer is for its own request. */
  state: string;
  /** PKCE S256 challenge; only the app knows the verifier. */
  challenge: string;
}

const TOKEN = /^[A-Za-z0-9_-]{43}$/;

/** The app's request, or null when the link is incomplete or altered. */
export function parseConnectRequest(params: Pick<URLSearchParams, 'get'>): ConnectRequest | null {
  const port = params.get('port') ?? '';
  const state = params.get('state') ?? '';
  const challenge = params.get('challenge') ?? '';
  if (!/^\d{4,5}$/.test(port) || Number(port) < 1024 || Number(port) > 65535) return null;
  if (!TOKEN.test(state) || !TOKEN.test(challenge)) return null;
  return { port: Number(port), state, challenge };
}

/** This page again, e.g. after signing in. */
export const connectPath = ({ port, state, challenge }: ConnectRequest) =>
  `${Routes.Connect}?${new URLSearchParams({ port: String(port), state, challenge }).toString()}`;

/** Only ever this Mac: the host is fixed, so a crafted link can't send the code elsewhere. */
export const appCallbackUrl = ({ port, state }: ConnectRequest, code: string) =>
  `http://127.0.0.1:${port}/?${new URLSearchParams({ code, state }).toString()}`;
