/**
 * Thin, safe wrapper over gtag for conversion events. GA is loaded via
 * @next/third-parties, which exposes window.gtag once ready; if it is not
 * present (GA disabled, blocked, or SSR) the call is a no-op.
 */
import { hasTrackingConsent, isTrackingTestSuppressed } from "@/lib/trackingConsent";

type GtagParams = Record<string, string | number | boolean | undefined>;

export function trackEvent(name: string, params: GtagParams = {}): void {
  if (typeof window === 'undefined') return;
  if (!hasTrackingConsent("analytics") || isTrackingTestSuppressed()) return;
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag !== 'function') return;
  const safeParams: GtagParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (/email|phone|address|message|customer_name|full_name|inquiry_id/i.test(key)) continue;
    if (typeof value === "string" && value.length > 300) continue;
    safeParams[key] = value;
  }
  gtag('event', name, safeParams);
}

function readCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : undefined;
}

/**
 * Fires a Meta (Facebook) standard event through BOTH the browser Pixel and the
 * server-side Conversions API, sharing one eventID so Meta deduplicates them
 * (counts the conversion once, but keeps the signal that ad blockers / ITP would
 * otherwise strip from the browser). The Pixel is set up via components/MetaPixel:
 * the fbq stub exists from hydration, so a call made before fbevents.js has
 * loaded (it loads at the window load event) is queued and
 * sent when it arrives. Both paths require explicit advertising consent and
 * share one event id for platform deduplication. Customer form fields are not
 * accepted as event data.
 */
export function trackMetaEvent(
  name: string,
  params: GtagParams = {},
  stableEventId?: string,
): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (!hasTrackingConsent("advertising") || isTrackingTestSuppressed()) return Promise.resolve(false);

  const eventId =
    stableEventId ??
    (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${name}-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const safeData: GtagParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (/email|phone|address|message|name|customer|inquiry_id|lead_id|url/i.test(key)) continue;
    if (typeof value === "string" && value.length > 120) continue;
    safeData[key] = value;
  }

  const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;
  if (typeof fbq === 'function') {
    try { fbq('track', name, safeData, { eventID: eventId }); } catch {}
  }

  let eventSourceUrl = window.location.origin;
  try {
    const path = window.location.pathname;
    eventSourceUrl = /@|\d{7,}/.test(path) ? window.location.origin : `${window.location.origin}${path}`;
  } catch {}

  const body = JSON.stringify({
    eventName: name,
    eventId,
    eventSourceUrl,
    actionSource: 'website',
    customData: safeData,
    advertisingConsent: true,
    fbp: readCookie('_fbp'),
    fbc: readCookie('_fbc'),
  });

  // Retries reuse the same event id, so a delayed response cannot double count.
  const send = async (): Promise<boolean> => {
    for (let attempt = 0; attempt < 3; attempt++) {
      if (!hasTrackingConsent("advertising") || isTrackingTestSuppressed()) return false;
      try {
        const response = await fetch('/api/meta-capi', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body,
        });
        if (response.ok) return true;
        if (response.status < 500 && response.status !== 429) return false;
      } catch {}
      if (attempt < 2) await new Promise((resolve) => window.setTimeout(resolve, 250 * (attempt + 1)));
    }
    return false;
  };
  return send();
}
