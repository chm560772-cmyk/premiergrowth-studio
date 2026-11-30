"use client";

import { useEffect, useRef, useState } from "react";

const REDIRECT_URL = "https://www.youtube.com/shorts/G29xUZO_6Eo";

export function DevToolsTrap() {
  const [triggered, setTriggered] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const redirectedRef = useRef(false);
  const triggeredRef = useRef(false);

  const goToMeme = () => {
    if (redirectedRef.current) return;
    redirectedRef.current = true;
    window.location.replace(REDIRECT_URL);
  };

  const activateTrapRef = useRef(() => {});

  useEffect(() => {
    const activateTrap = () => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;
      setTriggered(true);
    };
    activateTrapRef.current = activateTrap;

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const isF12 = e.key === "F12";
      const isInspect =
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        (key === "i" || key === "j" || key === "c");
      const isViewSource = (e.ctrlKey || e.metaKey) && key === "u";

      if (isF12 || isInspect || isViewSource) {
        e.preventDefault();
        e.stopPropagation();
        activateTrap();
      }
    };

    // Detect if DevTools is already open or docked via outer/inner viewport delta
    const checkDevToolsSize = () => {
      if (window.innerWidth < 500) return; // skip mobile
      const widthDiff = window.outerWidth - window.innerWidth;
      const heightDiff = window.outerHeight - window.innerHeight;
      if (widthDiff > 180 || heightDiff > 220) {
        activateTrap();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    const interval = window.setInterval(checkDevToolsSize, 1000);

    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!triggered) return;

    const el = videoRef.current;
    if (el) {
      el.currentTime = 0;
      el.muted = false;
      el.play().catch(() => {
        // Browser blocked unmuted autoplay — fallback to muted autoplay
        el.muted = true;
        el.play().catch(() => {});
      });
    }

    // Request browser fullscreen if permitted
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }

    // Safety fallback redirect in case video fails or takes too long
    const fallbackTimer = window.setTimeout(goToMeme, 7000);
    return () => window.clearTimeout(fallbackTimer);
  }, [triggered]);

  if (!triggered) return null;

  return (
    <div
      className="fixed inset-0 z-[99999] bg-black flex items-center justify-center overflow-hidden select-none"
      onClick={() => {
        if (videoRef.current?.muted) {
          videoRef.current.muted = false;
        }
      }}
    >
      <video
        ref={videoRef}
        src="/oscarmiyav.mp4"
        autoPlay
        playsInline
        onEnded={goToMeme}
        onError={goToMeme}
        onContextMenu={(e) => e.preventDefault()}
        className="w-full h-full object-cover pointer-events-none"
      />
    </div>
  );
}
