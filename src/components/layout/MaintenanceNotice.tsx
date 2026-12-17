"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Wrench, X } from "lucide-react";
import { maintenanceNotice as notice } from "@/lib/data/maintenanceNotice";

const STORAGE_KEY = "flourish-maintenance-notice-closed-at";

function readClosedAt(): number {
  try {
    return Number(window.localStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
}

function writeClosedAt(time: number) {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(time));
  } catch {
    // Storage blocked (private mode etc.): it just repeats per page load.
  }
}

/** Closable maintenance pop-up that reappears on an interval. Settings and
 *  the on/off switch live in `data/maintenanceNotice.ts`. */
export default function MaintenanceNotice() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const repeatMs = notice.repeatEveryMinutes * 60 * 1000;

  useEffect(() => {
    if (!notice.enabled) return;
    const due = () => Date.now() - readClosedAt() >= repeatMs;
    const first = window.setTimeout(() => {
      if (due()) setOpen(true);
    }, notice.firstShowAfterSeconds * 1000);
    const tick = window.setInterval(() => {
      if (due()) setOpen(true);
    }, 30 * 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(tick);
    };
  }, [repeatMs]);

  const close = useCallback(() => {
    writeClosedAt(Date.now());
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!notice.enabled || !open) return null;

  return (
    <div
      className="maintenance-backdrop fixed inset-0 z-[90] flex items-center justify-center bg-charcoal/55 px-4 backdrop-blur-[2px]"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="maintenance-title"
        aria-describedby="maintenance-message"
        onClick={(e) => e.stopPropagation()}
        className="maintenance-card theme-wine relative w-full max-w-md overflow-hidden rounded-[1.6rem] bg-white shadow-[0_30px_70px_-25px_rgba(58,15,43,0.7)]"
      >
        <div className="relative overflow-hidden bg-gradient-to-r from-plum via-burgundy to-plum px-6 pb-6 pt-7 text-white sm:px-8">
          <span aria-hidden className="pointer-events-none absolute -left-10 -top-14 h-40 w-40 rounded-full bg-gold-light/30 blur-3xl" />
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close maintenance notice"
            className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
          <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold-light/70 bg-white/10 text-gold-light">
            <Wrench className="h-6 w-6" aria-hidden />
          </span>
          <p className="relative mt-4 font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-light">
            Site Update
          </p>
          <h2 id="maintenance-title" className="relative mt-1 font-serif text-2xl leading-tight sm:text-3xl">
            {notice.title}
          </h2>
        </div>
        <div className="px-6 pb-7 pt-5 sm:px-8">
          <p id="maintenance-message" className="font-sans text-base leading-relaxed text-charcoal">
            {notice.message}
          </p>
          <button
            type="button"
            onClick={close}
            className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-plum px-6 py-3 font-sans text-sm font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-burgundy"
          >
            Okay, got it
          </button>
        </div>
      </div>
    </div>
  );
}
