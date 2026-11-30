"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const PHRASES = [
  "premiergrowth.studio ✦",
  "premiergrowth — Full-Stack Dev",
  "premiergrowth — AI & Automation",
  "premiergrowth — Let's Build ✦",
];

/**
 * Animates the browser tab title with a 1-by-1 typewriter effect
 * (typing forward and deleting backward) on the main portfolio pages.
 */
export function DynamicTabTitle() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith("/ticketsareeb") || pathname?.startsWith("/ticket/")) {
      return;
    }

    let phraseIdx = 0;
    let charIdx = 1;
    let isDeleting = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let stopped = false;

    const tick = () => {
      if (stopped) return;

      if (document.hidden) {
        document.title = "✦ premiergrowth.studio — Come back";
        timerId = setTimeout(tick, 600);
        return;
      }

      const current = PHRASES[phraseIdx];

      if (!isDeleting) {
        charIdx = Math.min(charIdx + 1, current.length);
        const cursor = charIdx < current.length ? "▍" : "";
        document.title = current.slice(0, charIdx) + cursor;

        if (charIdx >= current.length) {
          isDeleting = true;
          timerId = setTimeout(tick, 1800);
        } else {
          timerId = setTimeout(tick, 110);
        }
      } else {
        // Keep at least "p" so the browser tab never flickers to the raw URL
        const minLen = 1;
        charIdx = Math.max(charIdx - 1, minLen);
        document.title = current.slice(0, charIdx) + "▍";

        if (charIdx <= minLen) {
          isDeleting = false;
          phraseIdx = (phraseIdx + 1) % PHRASES.length;
          timerId = setTimeout(tick, 350);
        } else {
          timerId = setTimeout(tick, 60);
        }
      }
    };

    const handleVisibility = () => {
      if (!document.hidden && !stopped) {
        if (timerId) clearTimeout(timerId);
        tick();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    timerId = setTimeout(tick, 400);

    return () => {
      stopped = true;
      if (timerId) clearTimeout(timerId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [pathname]);

  return null;
}
