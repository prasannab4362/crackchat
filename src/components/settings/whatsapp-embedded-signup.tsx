'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Loader2, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  FB_SDK_VERSION,
  parseSignupMessage,
} from '@/lib/whatsapp/embedded-signup';

// Both ids are public by design (they ship in Meta's own sample code).
// Embedded Signup only appears once both are configured.
const APP_ID = process.env.NEXT_PUBLIC_META_APP_ID;
const CONFIG_ID = process.env.NEXT_PUBLIC_META_CONFIG_ID;

interface FacebookSdk {
  init: (options: Record<string, unknown>) => void;
  login: (
    callback: (response: { authResponse?: { code?: string } | null }) => void,
    options: Record<string, unknown>
  ) => void;
}

declare global {
  interface Window {
    FB?: FacebookSdk;
    fbAsyncInit?: () => void;
  }
}

let sdkPromise: Promise<FacebookSdk> | null = null;

function loadFacebookSdk(): Promise<FacebookSdk> {
  if (sdkPromise) return sdkPromise;
  sdkPromise = new Promise<FacebookSdk>((resolve, reject) => {
    window.fbAsyncInit = () => {
      if (!window.FB) return reject(new Error('Facebook SDK missing'));
      window.FB.init({
        appId: APP_ID,
        autoLogAppEvents: true,
        xfbml: true,
        version: FB_SDK_VERSION,
      });
      resolve(window.FB);
    };
    const script = document.createElement('script');
    script.async = true;
    script.defer = true;
    script.crossOrigin = 'anonymous';
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    script.onerror = () => {
      sdkPromise = null; // allow a retry (ad blockers, offline)
      reject(new Error('Facebook SDK failed to load'));
    };
    document.head.appendChild(script);
  });
  return sdkPromise;
}

export const embeddedSignupConfigured = Boolean(APP_ID && CONFIG_ID);

/**
 * "Connect with Facebook" — Meta's Embedded Signup popup. The popup
 * reports two things that arrive separately and in either order: the
 * customer's ids (a `message` event) and a token code (the `FB.login`
 * callback). Both are needed before the server can finish the job.
 */
export function WhatsAppEmbeddedSignup({
  onConnected,
}: {
  onConnected: () => void;
}) {
  const t = useTranslations('Settings.whatsapp');
  const [busy, setBusy] = useState(false);
  const pending = useRef<{
    code?: string;
    ids?: { phoneNumberId: string; wabaId: string };
    active: boolean;
  }>({ active: false });

  const finish = useCallback(() => {
    pending.current = { active: false };
    setBusy(false);
  }, []);

  const submitIfReady = useCallback(async () => {
    const { code, ids, active } = pending.current;
    if (!active || !code || !ids) return;
    pending.current = { active: false };
    try {
      const res = await fetch('/api/whatsapp/embedded-signup', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          code,
          waba_id: ids.wabaId,
          phone_number_id: ids.phoneNumberId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) {
        toast.error(data.error || t('embeddedSignupFailed'), {
          duration: 10000,
        });
      } else {
        toast.success(t('embeddedSignupConnected'));
      }
      // The number may be saved even when registration needs attention,
      // so always refresh what the page shows.
      onConnected();
    } catch {
      toast.error(t('embeddedSignupFailed'));
    } finally {
      setBusy(false);
    }
  }, [onConnected, t]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!pending.current.active) return;
      const message = parseSignupMessage(event.origin, event.data);
      if (!message) return;
      switch (message.kind) {
        case 'finish':
          pending.current.ids = {
            phoneNumberId: message.phoneNumberId,
            wabaId: message.wabaId,
          };
          void submitIfReady();
          break;
        case 'cancel':
          toast.message(t('embeddedSignupCancelled'));
          finish();
          break;
        case 'unsupported':
          toast.error(t('embeddedSignupUnsupported'));
          finish();
          break;
        case 'error':
          toast.error(message.message || t('embeddedSignupFailed'), {
            duration: 10000,
          });
          finish();
          break;
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [finish, submitIfReady, t]);

  if (!embeddedSignupConfigured) return null;

  const launch = async () => {
    setBusy(true);
    let sdk: FacebookSdk;
    try {
      sdk = await loadFacebookSdk();
    } catch {
      toast.error(t('embeddedSignupSdkFailed'));
      setBusy(false);
      return;
    }
    pending.current = { active: true };
    sdk.login(
      (response) => {
        const code = response.authResponse?.code;
        if (!code) {
          // Closed or declined. A CANCEL message may also arrive; only
          // the first one to reach `finish` shows a toast.
          if (pending.current.active) {
            toast.message(t('embeddedSignupCancelled'));
            finish();
          }
          return;
        }
        pending.current.code = code;
        void submitIfReady();
      },
      {
        config_id: CONFIG_ID,
        response_type: 'code',
        override_default_response_type: true,
        extras: { setup: {} },
      }
    );
  };

  return (
    <div className="border-border bg-card rounded-xl border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-foreground text-sm font-medium">
            {t('embeddedSignupTitle')}
          </p>
          <p className="text-muted-foreground text-xs">
            {t('embeddedSignupDesc')}
          </p>
        </div>
        <Button onClick={launch} disabled={busy} size="sm">
          {busy ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {t('embeddedSignupBusy')}
            </>
          ) : (
            <>
              <Link2 className="size-4" />
              {t('embeddedSignupButton')}
            </>
          )}
        </Button>
      </div>
      <p className="text-muted-foreground mt-3 text-[11px]">
        {t('embeddedSignupManualHint')}
      </p>
    </div>
  );
}
