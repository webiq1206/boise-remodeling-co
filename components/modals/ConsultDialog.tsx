"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { HeroConversion } from "@/components/approved/HeroConversion";

/**
 * The consultation dialog, loaded by ModalProvider the first time it opens.
 *
 * Owner request, 11 November 2026 (every form short, clear and very clean): the dialog shows the
 * same short request as the homepage and the contact page, under ONE heading, directly on the
 * dialog surface. Same /api/consultation pipeline and the same accepted-inquiry tracking; project
 * type and address are offered on step 2, after the request is sent.
 *
 * Owner, 29 November 2026: nothing uses the old estimators. The dialog used to read a planning
 * range this site's own engine had left in the tab and send it with the request. It no longer
 * reads, shows or sends one; a leftover range from an old tab is cleared when the dialog opens.
 */
export function ConsultDialog({ open, onClose }: { open: boolean; onClose: () => void; onRevise?: () => void }) {
  if (open && typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem("brc_estimate");
    } catch {
      /* storage unavailable */
    }
  }
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      {/* The dialog is a portal on <body>, outside the page shell: it carries the shell classes
          so it is the same paper surface as the page, and the form needs no card inside it. */}
      <DialogContent
        className="approved-shell site-remodeling consult-dialog max-w-lg w-[95vw] max-h-[90vh] overflow-y-auto"
        data-clarity-mask="true"
        aria-describedby={undefined}
      >
        <DialogTitle className="fold-form-title">Schedule your free in-home visit</DialogTitle>
        <HeroConversion blockId="consult-dialog-form" recovery showTitle={false} />
      </DialogContent>
    </Dialog>
  );
}
