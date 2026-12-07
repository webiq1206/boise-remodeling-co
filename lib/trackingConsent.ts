export const TRACKING_CONSENT_STORAGE_KEY = "brc_tracking_consent_v1";
export const TRACKING_CONSENT_EVENT = "brc:tracking-consent-change";
export const TRACKING_PREFERENCES_OPEN_EVENT = "brc:tracking-preferences-open";

export type TrackingPreferences = {
  analytics: boolean;
  advertising: boolean;
};

export type TrackingConsentSnapshot = TrackingPreferences & {
  decided: boolean;
  gpc: boolean;
  dnt: boolean;
};

type StoredPreferences = TrackingPreferences & { version: 1; savedAt: number };

declare global {
  interface Window {
    __BRC_TRACKING_CONSENT__?: TrackingPreferences;
    p5Consent?: Record<string, string>;
    __BRC_TRACKING_TEST_MODE__?: boolean;
  }

  interface Navigator {
    globalPrivacyControl?: boolean;
  }
}

const DENIED: TrackingPreferences = { analytics: false, advertising: false };

function privacySignals() {
  if (typeof navigator === "undefined") return { gpc: false, dnt: false };
  return {
    gpc: navigator.globalPrivacyControl === true,
    dnt: navigator.doNotTrack === "1",
  };
}

export function isTrackingTestSuppressed(): boolean {
  if (typeof window === "undefined") return true;
  if (window.__BRC_TRACKING_TEST_MODE__ === true) return true;
  if (typeof navigator !== "undefined" && navigator.webdriver === true) return true;
  try {
    return window.sessionStorage.getItem("p5_analytics_disabled") === "1";
  } catch {
    return false;
  }
}

export function readStoredTrackingPreferences(): TrackingPreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(TRACKING_CONSENT_STORAGE_KEY) ?? "null") as
      | Partial<StoredPreferences>
      | null;
    if (!parsed || parsed.version !== 1 || typeof parsed.savedAt !== "number") return null;
    if (typeof parsed.analytics !== "boolean" || typeof parsed.advertising !== "boolean") return null;
    return { analytics: parsed.analytics, advertising: parsed.advertising };
  } catch {
    return null;
  }
}

export function effectiveTrackingPreferences(
  stored: TrackingPreferences | null = readStoredTrackingPreferences(),
  signals = privacySignals(),
): TrackingConsentSnapshot {
  return {
    analytics: stored?.analytics === true && !signals.dnt,
    advertising: stored?.advertising === true && !signals.gpc && !signals.dnt,
    decided: stored !== null,
    gpc: signals.gpc,
    dnt: signals.dnt,
  };
}

export function hasTrackingConsent(category: keyof TrackingPreferences): boolean {
  if (isTrackingTestSuppressed()) return false;
  return effectiveTrackingPreferences()[category];
}

function removeCookie(name: string, domain?: string) {
  if (typeof document === "undefined") return;
  const domainPart = domain ? `; domain=${domain}` : "";
  document.cookie = `${name}=; Max-Age=0; path=/${domainPart}; SameSite=Lax; Secure`;
}

function clearAttributionStorage() {
  if (typeof window === "undefined") return;
  for (const key of [
    "p5_marketing_attribution_v1",
    "p5.quote-attribution.v1",
    "p5_attribution_first_v1",
    "p5_attribution_latest_v1",
  ]) {
    try { window.localStorage.removeItem(key); } catch {}
    try { window.sessionStorage.removeItem(key); } catch {}
  }
}

function clearOptionalCookies(preferences: TrackingPreferences) {
  if (typeof window === "undefined") return;
  const host = window.location.hostname.replace(/^www\./, "");
  const domains = [undefined, host, `.${host}`];
  const names = [
    ...(!preferences.analytics ? ["_ga", "_gid", "_gat"] : []),
    ...(!preferences.advertising ? ["_gcl_au", "_gcl_aw", "_fbp", "_fbc"] : []),
  ];
  for (const name of names) for (const domain of domains) removeCookie(name, domain);
}

function publishPreferences(preferences: TrackingPreferences, decided: boolean) {
  if (typeof window === "undefined") return;
  const signals = privacySignals();
  const effective = {
    analytics: preferences.analytics && !signals.dnt,
    advertising: preferences.advertising && !signals.gpc && !signals.dnt,
  };
  window.__BRC_TRACKING_CONSENT__ = effective;
  window.p5Consent = {
    analytics_storage: effective.analytics ? "granted" : "denied",
    ad_storage: effective.advertising ? "granted" : "denied",
    ad_user_data: effective.advertising ? "granted" : "denied",
    ad_personalization: effective.advertising ? "granted" : "denied",
  };
  if (!effective.advertising) clearAttributionStorage();
  clearOptionalCookies(effective);
  window.dispatchEvent(new CustomEvent(TRACKING_CONSENT_EVENT, {
    detail: { ...effective, decided, ...signals },
  }));
  window.dispatchEvent(new CustomEvent("p5:consent"));
  window.dispatchEvent(new CustomEvent("p5:marketing-consent", {
    detail: effective.advertising ? "granted" : "denied",
  }));
}

/** Apply a visitor's explicit choice. Privacy signals always override it. */
export function saveTrackingPreferences(preferences: TrackingPreferences): TrackingConsentSnapshot {
  const stored: StoredPreferences = {
    version: 1,
    analytics: preferences.analytics,
    advertising: preferences.advertising,
    savedAt: Date.now(),
  };
  try {
    window.localStorage.setItem(TRACKING_CONSENT_STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // The current page still honors the choice in memory if browser storage is blocked.
  }
  publishPreferences(preferences, true);
  return effectiveTrackingPreferences(preferences);
}

/** Initialize fail-closed consent for this page and clear legacy campaign state. */
export function initializeTrackingConsent(): TrackingConsentSnapshot {
  const stored = readStoredTrackingPreferences();
  if (!stored || !effectiveTrackingPreferences(stored).advertising) clearAttributionStorage();
  publishPreferences(stored ?? DENIED, stored !== null);
  return effectiveTrackingPreferences(stored);
}

export function refreshTrackingConsent(): TrackingConsentSnapshot {
  const stored = readStoredTrackingPreferences();
  if (!stored || !effectiveTrackingPreferences(stored).advertising) clearAttributionStorage();
  publishPreferences(stored ?? DENIED, stored !== null);
  return effectiveTrackingPreferences(stored);
}

export function openTrackingPreferences(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(TRACKING_PREFERENCES_OPEN_EVENT));
}
