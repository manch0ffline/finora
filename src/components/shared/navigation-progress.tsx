"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/** Show loader only if nav still pending after this (skips flash on fast pages). */
const SHOW_DELAY_MS = 160;
/** Hard cap so overlay can never stick. */
const SAFETY_MS = 3500;

/**
 * Fast navigation UX:
 * - Fast switches (<160ms): no loader at all
 * - Slow fetches: dim + spinner, hide the moment the route is ready
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  const showTimer = useRef<number | null>(null);
  const progressTimers = useRef<number[]>([]);
  const safetyTimer = useRef<number | null>(null);
  const pending = useRef(false);
  const isVisible = useRef(false);
  const navId = useRef(0);
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const prevRoute = useRef(routeKey);

  const clearShowTimer = () => {
    if (showTimer.current != null) {
      window.clearTimeout(showTimer.current);
      showTimer.current = null;
    }
  };

  const clearProgressTimers = () => {
    progressTimers.current.forEach((id) => window.clearTimeout(id));
    progressTimers.current = [];
  };

  const clearSafety = () => {
    if (safetyTimer.current != null) {
      window.clearTimeout(safetyTimer.current);
      safetyTimer.current = null;
    }
  };

  const unlockScroll = () => {
    document.documentElement.style.overflow = "";
  };

  const hideNow = useCallback(() => {
    clearShowTimer();
    clearProgressTimers();
    clearSafety();
    pending.current = false;
    isVisible.current = false;
    setVisible(false);
    setProgress(0);
    unlockScroll();
  }, []);

  const start = useCallback(() => {
    if (pending.current) return;

    pending.current = true;
    const id = ++navId.current;

    clearShowTimer();
    showTimer.current = window.setTimeout(() => {
      if (!pending.current || navId.current !== id) return;

      isVisible.current = true;
      setVisible(true);
      setProgress(20);
      document.documentElement.style.overflow = "hidden";

      clearProgressTimers();
      progressTimers.current.push(
        window.setTimeout(() => {
          if (pending.current && navId.current === id) setProgress(45);
        }, 100),
        window.setTimeout(() => {
          if (pending.current && navId.current === id) setProgress(70);
        }, 280),
        window.setTimeout(() => {
          if (pending.current && navId.current === id) setProgress(88);
        }, 600)
      );

      clearSafety();
      safetyTimer.current = window.setTimeout(() => {
        if (navId.current === id) hideNow();
      }, SAFETY_MS);
    }, SHOW_DELAY_MS);
  }, [hideNow]);

  // Route updated → navigation done → hide immediately
  useEffect(() => {
    if (prevRoute.current === routeKey) return;
    prevRoute.current = routeKey;

    if (!pending.current && !isVisible.current) return;

    const id = navId.current;
    clearShowTimer();
    clearProgressTimers();
    clearSafety();
    pending.current = false;

    if (isVisible.current) {
      setProgress(100);
      // One frame at 100%, then remove — feels complete without lag
      requestAnimationFrame(() => {
        if (navId.current !== id && pending.current) return;
        isVisible.current = false;
        setVisible(false);
        setProgress(0);
        unlockScroll();
      });
    } else {
      unlockScroll();
      setProgress(0);
    }
  }, [routeKey]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:")
      ) {
        return;
      }
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      try {
        const url = new URL(href, window.location.href);
        if (url.origin !== window.location.origin) return;

        const nextKey = `${url.pathname}?${url.searchParams.toString()}`;
        const currentKey = `${window.location.pathname}?${window.location.search.slice(1)}`;
        if (nextKey === currentKey) return;

        start();
      } catch {
        // ignore
      }
    };

    const originalPush = history.pushState.bind(history);
    history.pushState = (...args) => {
      try {
        const url = args[2];
        if (typeof url === "string") {
          const next = new URL(url, window.location.href);
          const nextKey = `${next.pathname}?${next.searchParams.toString()}`;
          const currentKey = `${window.location.pathname}?${window.location.search.slice(1)}`;
          if (nextKey !== currentKey) start();
        }
      } catch {
        // ignore
      }
      return originalPush(...args);
    };

    document.addEventListener("click", onClick, true);
    const onPageShow = () => hideNow();
    window.addEventListener("pageshow", onPageShow);

    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pageshow", onPageShow);
      history.pushState = originalPush;
      hideNow();
    };
  }, [start, hideNow]);

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-[90] bg-background/50 backdrop-blur-[1px] transition-opacity duration-100",
          visible
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
        aria-hidden={!visible}
      />

      <div
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5 overflow-hidden transition-opacity duration-100",
          visible ? "opacity-100" : "opacity-0"
        )}
        aria-hidden={!visible}
      >
        <div
          className="h-full bg-primary shadow-[0_0_10px_2px] shadow-primary/40 transition-[width] duration-100 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div
        className={cn(
          "fixed inset-0 z-[95] flex items-center justify-center transition-opacity duration-100",
          visible
            ? "pointer-events-none opacity-100"
            : "pointer-events-none opacity-0"
        )}
        role={visible ? "status" : undefined}
        aria-live={visible ? "polite" : undefined}
        aria-busy={visible || undefined}
      >
        <div className="flex items-center gap-2.5 rounded-xl border bg-card px-3.5 py-2.5 shadow-lg ring-1 ring-foreground/10">
          <Loader2 className="size-4 animate-spin text-primary" aria-hidden />
          <span className="text-sm font-medium">Loading…</span>
        </div>
      </div>
    </>
  );
}
