"use client";

import { useEffect } from "react";
import { hasTrackingConsent, isTrackingTestSuppressed, TRACKING_CONSENT_EVENT } from "@/lib/trackingConsent";

const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "2461987544292871";

type MetaWindow = Window & {
  fbq?: (...args: unknown[]) => void;
  _fbq?: (...args: unknown[]) => void;
  __brcMetaPixelReady?: boolean;
};

/** The Pixel is not initialized and makes no request before explicit ad consent. */
export function MetaPixel() {
  useEffect(() => {
    let wasAllowed = false;
    const update = () => {
      const w = window as MetaWindow;
      const allowed = process.env.NODE_ENV === "production" &&
        Boolean(META_PIXEL_ID) &&
        hasTrackingConsent("advertising") &&
        !isTrackingTestSuppressed();

      if (!allowed) {
        if (typeof w.fbq === "function") {
          try { w.fbq("consent", "revoke"); } catch {}
        }
        wasAllowed = false;
        return;
      }

      if (!w.fbq) {
        const fbq = function (...args: unknown[]) {
          const self = fbq as typeof fbq & { callMethod?: (...values: unknown[]) => void; queue: unknown[][] };
          if (self.callMethod) self.callMethod(...args);
          else self.queue.push(args);
        } as typeof w.fbq & { queue: unknown[][]; loaded?: boolean; version?: string };
        fbq.queue = [];
        fbq.loaded = true;
        fbq.version = "2.0";
        w.fbq = fbq;
        w._fbq = fbq;
      }

      try {
        w.fbq("consent", "grant");
        w.fbq("set", "autoConfig", false, META_PIXEL_ID);
        if (!w.__brcMetaPixelReady) {
          w.fbq("init", META_PIXEL_ID);
          w.__brcMetaPixelReady = true;
          const script = document.createElement("script");
          script.async = true;
          script.src = "https://connect.facebook.net/en_US/fbevents.js";
          script.dataset.brcMetaPixel = "true";
          document.head.appendChild(script);
        }
        if (!wasAllowed) w.fbq("track", "PageView");
      } catch {}
      wasAllowed = true;
    };

    window.addEventListener(TRACKING_CONSENT_EVENT, update);
    update();
    return () => window.removeEventListener(TRACKING_CONSENT_EVENT, update);
  }, []);

  return null;
}
