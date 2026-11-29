import { useEffect, useRef, useState } from 'react';
import { api, ApiError } from '../services/api';
import { useTheme } from '../lib/theme';

/**
 * "Continue with Google" using Google Identity Services.
 *
 * Security notes:
 *  - Before each button render we ask OUR server for a single-use nonce and hand it to Google; the nonce comes
 *    back inside Google's signed ID token and the server rejects any token that doesn't carry it (replay protection).
 *  - The ID token is only forwarded to our backend, which verifies it with Google. The browser never decides who the user is.
 *  - Set VITE_GOOGLE_CLIENT_ID to enable; without it the button is simply not rendered.
 */
const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim();

interface GsiId {
  initialize(cfg: Record<string, unknown>): void;
  renderButton(el: HTMLElement, opts: Record<string, unknown>): void;
}
declare global {
  interface Window { google?: { accounts?: { id?: GsiId } } }
}

let loader: Promise<void> | null = null;
function loadGsi(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!loader) {
    loader = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.defer = true;
      s.onload = () => resolve();
      s.onerror = () => { loader = null; reject(new Error('Google script blocked')); };
      document.head.appendChild(s);
    });
  }
  return loader;
}

export const googleEnabled = !!CLIENT_ID;

export function GoogleButton({ mode, onCredential, onError }: {
  mode: 'signin' | 'signup';
  onCredential: (credential: string, nonce: string) => Promise<void>;
  onError: (message: string) => void;
}) {
  const { theme } = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [round, setRound] = useState(0); // bump to fetch a fresh nonce + re-render the button
  const cb = useRef({ onCredential, onError });
  cb.current = { onCredential, onError };

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;
    (async () => {
      try {
        await loadGsi();
        const { nonce } = await api<{ nonce: string }>('/auth/google/nonce', { method: 'POST', body: {} });
        const gid = window.google?.accounts?.id;
        if (cancelled || !gid || !box.current) return;
        gid.initialize({
          client_id: CLIENT_ID,
          nonce,
          ux_mode: 'popup',
          auto_select: false,
          cancel_on_tap_outside: true,
          callback: async (resp: { credential?: string }) => {
            if (!resp.credential) return cb.current.onError('Google sign-in was cancelled.');
            try {
              await cb.current.onCredential(resp.credential, nonce);
            } catch (e) {
              cb.current.onError(e instanceof ApiError ? e.message : 'Google sign-in failed. Please try again.');
              setRound((n) => n + 1); // the nonce is single-use: get a new one
            }
          },
        });
        box.current.innerHTML = '';
        gid.renderButton(box.current, {
          type: 'standard',
          theme: theme === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          shape: 'pill',
          text: mode === 'signup' ? 'signup_with' : 'continue_with',
          logo_alignment: 'left',
          width: Math.min(400, box.current.clientWidth || 360),
        });
        setReady(true);
      } catch {
        if (!cancelled) setReady(false);
      }
    })();
    // Nonces live 5 minutes server-side; refresh before that so a long-open page still works.
    const t = window.setTimeout(() => setRound((n) => n + 1), 4 * 60_000);
    return () => { cancelled = true; window.clearTimeout(t); };
  }, [theme, mode, round]);

  if (!CLIENT_ID) return null;
  return (
    <div className="relative min-h-[44px]">
      {!ready && <div className="skeleton absolute inset-0 h-11 rounded-full" aria-hidden />}
      <div ref={box} className="flex min-h-[44px] justify-center" />
    </div>
  );
}

export const OrDivider = ({ label = 'or continue with email' }: { label?: string }) => (
  <div className="my-5 flex items-center gap-3 text-xs text-muted" role="separator">
    <span className="h-px flex-1 bg-line" />{label}<span className="h-px flex-1 bg-line" />
  </div>
);
