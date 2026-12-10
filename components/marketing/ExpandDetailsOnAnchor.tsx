"use client";

import { useEffect } from "react";

/** Reopen a section even if the reader previously collapsed the target.
 * Keep ordinary fragment links, Back, and modified clicks native. */
export function ExpandDetailsOnAnchor() {
  useEffect(() => {
    function reveal(fragment: string) {
      if (!fragment) return;
      let id: string;
      try { id = decodeURIComponent(fragment); } catch { return; }
      const target = document.getElementById(id);
      const section = target?.closest<HTMLDetailsElement>("details.guide-section-details");
      if (!target || !section || section.open) return;
      section.open = true;
      requestAnimationFrame(() => {
        if (target.isConnected) target.scrollIntoView({ behavior: "instant", block: "start" });
      });
    }
    function clicked(event: MouseEvent) {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      if (link) reveal(link.hash.slice(1));
    }
    const changed = () => reveal(window.location.hash.slice(1));
    changed();
    document.addEventListener("click", clicked, true);
    window.addEventListener("hashchange", changed);
    return () => {
      document.removeEventListener("click", clicked, true);
      window.removeEventListener("hashchange", changed);
    };
  }, []);
  return null;
}
