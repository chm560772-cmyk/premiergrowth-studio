"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GooeyLoader } from "@/components/ui/loader-10";

type LoadingScreenProps = {
  /** Maximum wait threshold in ms if network stalls (default 1800ms) */
  timeout?: number;
};

export function LoadingScreen({ timeout = 1800 }: LoadingScreenProps) {
  const [done, setDone] = useState(false);
  const [progress, setProgress] = useState(15);
  const [statusText, setStatusText] = useState("Initializing Core Systems...");

  useEffect(() => {
    let isMounted = true;
    const startTime = performance.now();

    // 1. Detect hardware performance capability and tag root
    if (typeof window !== "undefined") {
      const nav = navigator as Navigator & { deviceMemory?: number };
      const isLowPower =
        (nav.hardwareConcurrency || 8) <= 4 ||
        (nav.deviceMemory || 8) <= 4 ||
        window.matchMedia("(pointer: coarse)").matches;
      document.documentElement.dataset.lowPower = isLowPower ? "1" : "0";
    }

    // 2. Critical Asset Preloader Promises
    const preloadTasks: Promise<unknown>[] = [];

    // Preload & decode primary sculpture texture so WebGL renders immediately
    const sculpturePromise = new Promise<void>((resolve) => {
      const img = new Image();
      img.src = "/sculpture-light.webp";
      if (img.decode) {
        img.decode().then(resolve).catch(() => resolve());
      } else {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      }
    }).then(() => {
      if (isMounted) {
        setProgress((prev) => Math.max(prev, 60));
        setStatusText("Warming 3D Engine & Shaders...");
      }
    });
    preloadTasks.push(sculpturePromise);

    // Preload critical typography fonts so text renders with zero layout shift
    if (typeof document !== "undefined" && document.fonts) {
      const fontsPromise = document.fonts.ready.then(() => {
        if (isMounted) {
          setProgress((prev) => Math.max(prev, 85));
          setStatusText("Optimizing Layout & Motion...");
        }
      });
      preloadTasks.push(fontsPromise);
    }

    // Pre-cache local world data for contact 3D globe
    const dataPromise = fetch("/countries-110m.json", { cache: "force-cache" })
      .catch(() => {})
      .then(() => {
        if (isMounted) setProgress((prev) => Math.max(prev, 92));
      });
    preloadTasks.push(dataPromise);

    // Smooth progress simulation while tasks resolve
    const ticker = setInterval(() => {
      setProgress((old) => {
        if (old < 88) return old + 3;
        return old;
      });
    }, 45);

    // When all critical assets are ready (or timeout hits)
    const allReadyPromise = Promise.all(preloadTasks);
    const timeoutPromise = new Promise((resolve) => setTimeout(resolve, timeout));

    Promise.race([allReadyPromise, timeoutPromise]).then(() => {
      if (!isMounted) return;
      clearInterval(ticker);
      setProgress(100);
      setStatusText("Ready");

      // Minimum display time (min 600ms) for smooth visual feel before fade-out
      const elapsed = performance.now() - startTime;
      const minDisplay = 650;
      const remainingDelay = Math.max(0, minDisplay - elapsed);

      setTimeout(() => {
        if (isMounted) setDone(true);
      }, remainingDelay);
    });

    return () => {
      isMounted = false;
      clearInterval(ticker);
    };
  }, [timeout]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[300] flex flex-col items-center justify-center select-none"
          style={{
            background: "var(--background)",
            color: "var(--foreground)",
          }}
        >
          {/* Brand header */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-2 mb-8"
          >
            <span
              className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-white"
              style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
            >
              premiergrowth
            </span>
          </motion.div>

          {/* Gooey Loader */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="my-2"
          >
            <GooeyLoader
              primaryColor="#7d84ef"
              secondaryColor="#b8bdf0"
              borderColor="rgba(125, 132, 239, 0.35)"
            />
          </motion.div>

          {/* Loading status & percentage */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.15 }}
            className="flex flex-col items-center gap-1.5 mt-8 font-mono text-xs text-zinc-500 dark:text-zinc-400"
          >
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span>{statusText}</span>
            </div>
            <span className="text-[11px] font-semibold text-primary">{progress}%</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default LoadingScreen;
