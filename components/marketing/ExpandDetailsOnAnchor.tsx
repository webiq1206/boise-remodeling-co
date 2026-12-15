"use client";

import { useEffect, useRef, useState } from "react";

/** The document stays fully navigable with native headings and details.
 * This control is local to one article or planning group. */
export function ExpandDetailsOnAnchor({ label }: { label?: string } = {}) {
  const control = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const group = control.current?.parentElement;
    if (!group) return;
    const rows = Array.from(group.querySelectorAll<HTMLDetailsElement>("details.guide-section-details"));
    const takeaways = group.previousElementSibling;
    const all = takeaways instanceof HTMLDetailsElement && takeaways.matches(".key-takeaways")
      ? [takeaways, ...rows] : rows;
    const wide = window.matchMedia("(min-width: 768px)");
    const update = () => setExpanded(rows.every(row => row.open));
    const showWide = () => {
      // Never close something the reader opened when rotating their phone.
      if (wide.matches) all.forEach(row => { row.open = true; });
      update();
    };
    function reveal(fragment: string) {
      if (!fragment) return;
      let id: string;
      try { id = decodeURIComponent(fragment); } catch { return; }
      const target = document.getElementById(id);
      const section = target?.closest<HTMLDetailsElement>("details.guide-section-details");
      if (!target || !section || !rows.includes(section)) return;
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
    let restore: HTMLDetailsElement[] = [];
    const print = () => {
      restore = all.filter(row => !row.open);
      restore.forEach(row => { row.open = true; });
    };
    const afterPrint = () => restore.forEach(row => { row.open = false; });
    showWide();
    changed();
    setReady(rows.length > 1);
    rows.forEach(row => row.addEventListener("toggle", update));
    document.addEventListener("click", clicked, true);
    window.addEventListener("hashchange", changed);
    window.addEventListener("beforeprint", print);
    window.addEventListener("afterprint", afterPrint);
    wide.addEventListener("change", showWide);
    return () => {
      rows.forEach(row => row.removeEventListener("toggle", update));
      document.removeEventListener("click", clicked, true);
      window.removeEventListener("hashchange", changed);
      window.removeEventListener("beforeprint", print);
      window.removeEventListener("afterprint", afterPrint);
      wide.removeEventListener("change", showWide);
    };
  }, []);

  return (
    <div ref={control} className="reading-controls">
      {label && <span className="reading-heading">{label}</span>}
      {ready && <button type="button" onClick={() => {
        control.current?.parentElement?.querySelectorAll<HTMLDetailsElement>("details.guide-section-details")
          .forEach(row => { row.open = !expanded; });
        setExpanded(!expanded);
      }}>{expanded ? "Close all sections" : "Open all sections"}</button>}
    </div>
  );
}
