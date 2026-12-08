"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./TrackingConsent.module.css";
import {
  effectiveTrackingPreferences,
  initializeTrackingConsent,
  openTrackingPreferences,
  readStoredTrackingPreferences,
  refreshTrackingConsent,
  saveTrackingPreferences,
  TRACKING_CONSENT_EVENT,
  TRACKING_PREFERENCES_OPEN_EVENT,
  type TrackingConsentSnapshot,
  type TrackingPreferences,
} from "@/lib/trackingConsent";

const DEFAULT_PREFERENCES: TrackingPreferences = { analytics: false, advertising: false };

export default function TrackingConsentManager() {
  const [snapshot, setSnapshot] = useState<TrackingConsentSnapshot>(() => effectiveTrackingPreferences());
  const [draft, setDraft] = useState<TrackingPreferences>(DEFAULT_PREFERENCES);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const dialogRef = useRef<HTMLElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const initial = initializeTrackingConsent();
    setSnapshot(initial);
    setDraft(readStoredTrackingPreferences() ?? DEFAULT_PREFERENCES);

    const changed = (event: Event) => {
      const detail = (event as CustomEvent<TrackingConsentSnapshot>).detail;
      setSnapshot(detail ?? refreshTrackingConsent());
      setDraft(readStoredTrackingPreferences() ?? DEFAULT_PREFERENCES);
    };
    const openSettings = () => {
      setDraft(readStoredTrackingPreferences() ?? DEFAULT_PREFERENCES);
      setSettingsOpen(true);
    };
    const refresh = () => setSnapshot(refreshTrackingConsent());
    const storage = (event: StorageEvent) => {
      if (event.key === null || event.key === "brc_tracking_consent_v1") refresh();
    };

    window.addEventListener(TRACKING_CONSENT_EVENT, changed);
    window.addEventListener(TRACKING_PREFERENCES_OPEN_EVENT, openSettings);
    window.addEventListener("storage", storage);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener(TRACKING_CONSENT_EVENT, changed);
      window.removeEventListener(TRACKING_PREFERENCES_OPEN_EVENT, openSettings);
      window.removeEventListener("storage", storage);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  useEffect(() => {
    if (!settingsOpen) return;
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    dialog?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setSettingsOpen(false);
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const controls = [...dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex="0"]',
      )];
      if (!controls.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previousFocus.current?.focus();
    };
  }, [settingsOpen]);

  const save = (preferences: TrackingPreferences) => {
    const next = saveTrackingPreferences(preferences);
    setSnapshot(next);
    setDraft({ analytics: preferences.analytics, advertising: preferences.advertising });
    setSettingsOpen(false);
  };

  const open = () => {
    setDraft(readStoredTrackingPreferences() ?? DEFAULT_PREFERENCES);
    setSettingsOpen(true);
  };

  const gpcBlocksAds = snapshot.gpc || snapshot.dnt;

  return (
    <>
      {!snapshot.decided ? (
        <aside className={styles.notice} aria-label="Optional tracking choices">
          <div className={styles.copy}>
            <h2 className={styles.title}>Your privacy choices</h2>
            <p>
              Optional analytics and advertising are off unless you choose to allow them.
              Your estimate, calls, and requests work either way.
            </p>
            {gpcBlocksAds ? (
              <p className={styles.signal}>
                {snapshot.gpc
                  ? "Your browser’s Global Privacy Control is blocking advertising tracking."
                  : "Your browser’s Do Not Track setting is blocking optional tracking."}
              </p>
            ) : null}
          </div>
          <div className={styles.actions}>
            <button type="button" className={styles.accept} onClick={() => save({ analytics: true, advertising: true })}>
              Accept optional tracking
            </button>
            <button type="button" className={styles.reject} onClick={() => save(DEFAULT_PREFERENCES)}>
              Reject optional tracking
            </button>
            <button type="button" className={styles.customize} onClick={open}>
              Customize
            </button>
          </div>
        </aside>
      ) : (
        <button type="button" className={styles.reopen} onClick={open}>
          Privacy settings
        </button>
      )}

      {settingsOpen ? (
        <div className={styles.backdrop} onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSettingsOpen(false);
        }}>
          <section
            ref={dialogRef}
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="tracking-settings-title"
            aria-describedby="tracking-settings-description"
            tabIndex={-1}
          >
            <h2 id="tracking-settings-title" className={styles.dialogTitle}>Privacy settings</h2>
            <p id="tracking-settings-description" className={styles.dialogDescription}>
              Required site functions always stay on. Choose whether to allow optional analytics
              and advertising. You can change these choices later using Privacy settings.
            </p>
            <label className={styles.choice}>
              <input data-clarity-mask="True"
                type="checkbox"
                checked={draft.analytics}
                onChange={(event) => setDraft((value) => ({ ...value, analytics: event.target.checked }))}
              />
              <span>
                <strong>Analytics</strong>
                <small>Measure site use and estimate completion.</small>
              </span>
            </label>
            <label className={styles.choice}>
              <input data-clarity-mask="True"
                type="checkbox"
                checked={draft.advertising && !gpcBlocksAds}
                disabled={gpcBlocksAds}
                onChange={(event) => setDraft((value) => ({ ...value, advertising: event.target.checked }))}
              />
              <span>
                <strong>Advertising and campaign attribution</strong>
                <small>
                  Measure ad leads and remember ad campaign identifiers.
                  {gpcBlocksAds ? " Disabled by your browser privacy signal." : ""}
                </small>
              </span>
            </label>
            <div className={styles.dialogActions}>
              <button type="button" className={styles.reject} onClick={() => save(DEFAULT_PREFERENCES)}>
                Reject optional tracking
              </button>
              <button type="button" className={styles.accept} onClick={() => save(draft)}>
                Save choices
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}

export function PrivacySettingsButton() {
  return (
    <button type="button" className={styles.footerButton} onClick={openTrackingPreferences}>
      Privacy settings
    </button>
  );
}
