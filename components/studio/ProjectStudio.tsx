"use client";

import "./unified.css";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";

// Pre-rendered, source-controlled editorial content only. Customer data and
// planning notes never enter this markup or the HTML parsing path.
export default function ProjectStudio({ page }: {
  page: { brand: number; accent: string; ink: string; content: string; model: string }
}) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const script = document.createElement("script");
    script.src = "/p5-studio/interactive.js?v=20261214unified1";
    // The editorial link is static HTML. Route normal activation through Next
    // so returning from Services restores the correct page and quote section.
    const openRequest = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (!(event.target instanceof Element) || !event.target.closest('a[href="/#request"]')) return;
      const form = document.getElementById("request");
      if (!form) return;
      event.preventDefault();
      router.push("/#request", { scroll: false });
      form.scrollIntoView({ block: "start", behavior: "instant" });
      if (!form.hasAttribute("tabindex")) form.tabIndex = -1;
      form.focus({ preventScroll: true });
    };
    host.addEventListener("click", openRequest);
    host.append(script);
    return () => {
      host.removeEventListener("click", openRequest);
      host.dispatchEvent(new Event("p5:detach"));
      script.remove();
    };
  }, [page.brand, router]);
  return (
    <div className="p5-study" ref={root} data-brand={page.brand} data-design="p5-planning-20261213"
      style={{ "--color-accent": page.accent, "--accent-ink": page.ink } as CSSProperties}>
      <div dangerouslySetInnerHTML={{ __html: page.content }} />
      <script data-study-model="" type="application/json" dangerouslySetInnerHTML={{ __html: page.model }} />
    </div>
  );
}
