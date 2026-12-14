"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/Icon";

type EvidenceDrawerProps = {
  title: string;
  page: number;
  text: string;
  onClose: () => void;
};

export function EvidenceDrawer({ title, page, text, onClose }: EvidenceDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return <><button aria-label="Close evidence drawer" className="drawer-scrim" onClick={onClose} type="button" /><aside aria-label="Evidence drawer" aria-modal="true" className="evidence-drawer" role="dialog"><div className="drawer-header"><div><p className="section-kicker">Source evidence</p><h2>{title} · page {page}</h2></div><button aria-label="Close evidence drawer" className="icon-button drawer-close" onClick={onClose} ref={closeRef} type="button"><Icon name="close" size={20} /></button></div><div className="drawer-page"><div className="page-number">Page {page}</div><p className="drawer-context">{text}</p><p className="drawer-helper">This context is shown from the stored evidence span for this comparison.</p></div></aside></>;
}

