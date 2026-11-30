"use client";

import { motion } from "framer-motion";
import { useState, useEffect, useRef } from "react";

interface RevealTextProps {
  text?: string;
  textColor?: string;
  overlayColor?: string;
  fontSize?: string;
  fontWeight?: string;
  letterSpacing?: string;
  letterDelay?: number;
  overlayDelay?: number;
  overlayDuration?: number;
  springDuration?: number;
  letterImages?: string[];
  className?: string;
  repeatInterval?: number; // ms to wait before replaying (e.g. 5000 for 5 seconds)
  autoReplay?: boolean;
}

export const DEFAULT_LETTER_IMAGES = [
  "https://cdn.21st.dev/assets/mirror/0b/0b9ef6fff23ee3255a419d5ad0e5c6610d9a4e54a3441136e15f01b255594567.jpg", // S
  "https://cdn.21st.dev/assets/mirror/44/4481032f50f8d688268b28e49f0c1944bc9d46a9be1d8744f318483251fb4ca5.jpg", // T
  "https://cdn.21st.dev/assets/mirror/dc/dce249444517cd0fbadad8db875f59fd1730bd60dbd0fa1a49e4a23b58a19fd6.jpg", // U
  "https://cdn.21st.dev/assets/mirror/75/75be0ee67518d0db10eeea6afedad0aa6d6036fff0a3938dc2bda35f4e4333ff.jpg", // N
  "https://cdn.21st.dev/assets/mirror/4c/4c974d71baca0cabdb22ce7f26d11119c71be54d10a943ae94822a1ab21026ca.jpg", // N
  "https://cdn.21st.dev/assets/mirror/cc/ccf3cb0926c7d42b54f1a8bfc4ff63bd97a73ee71d667a1af7d2a1999b062b53.jpg", // I
  "https://cdn.21st.dev/assets/mirror/c5/c57bcf57be1f52e138b02dab40ba18a6a42823d9068172020eea1ac645068626.jpg", // N
  "https://cdn.21st.dev/assets/mirror/f4/f490732d34c74d72126780e3b77ed573fdac5b603079c2b9ffff04f0150cef6d.jpg", // G
];

export function RevealText({
  text = "premiergrowth",
  textColor = "text-current",
  overlayColor = "text-primary",
  fontSize = "text-[17px]",
  fontWeight = "font-semibold",
  letterSpacing = "tracking-tight",
  letterDelay = 0.05,
  overlayDelay = 0.035,
  overlayDuration = 0.35,
  springDuration = 550,
  letterImages = DEFAULT_LETTER_IMAGES,
  className = "",
  repeatInterval = 5000,
  autoReplay = true,
}: RevealTextProps) {
  const [animKey, setAnimKey] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [showOverlayText, setShowOverlayText] = useState(false);
  const hoveredRef = useRef<number | null>(null);
  hoveredRef.current = hoveredIndex;

  useEffect(() => {
    setShowOverlayText(false);

    // Calculate when the last letter spring entrance completes
    const lastLetterDelay = (text.length - 1) * letterDelay;
    const springTotalMs = lastLetterDelay * 1000 + springDuration;

    // Trigger overlay color sweep after letters finish springing in
    const overlayTimer = setTimeout(() => {
      setShowOverlayText(true);
    }, springTotalMs);

    if (!autoReplay) {
      return () => clearTimeout(overlayTimer);
    }

    // Time when the full animation (spring entrance + overlay sweep) completes
    const sweepTotalMs = springTotalMs + (text.length * overlayDelay * 1000) + (overlayDuration * 1000);
    // Wait repeatInterval (default 5 seconds) after animation finishes before replaying
    const nextCycleMs = sweepTotalMs + repeatInterval;

    const repeatTimer = setTimeout(() => {
      // If user is actively hovering over a letter, don't interrupt; defer to next tick
      if (hoveredRef.current !== null) {
        const deferTimer = setInterval(() => {
          if (hoveredRef.current === null) {
            clearInterval(deferTimer);
            setAnimKey((prev) => prev + 1);
          }
        }, 1000);
        return;
      }
      setAnimKey((prev) => prev + 1);
    }, nextCycleMs);

    return () => {
      clearTimeout(overlayTimer);
      clearTimeout(repeatTimer);
    };
  }, [
    animKey,
    autoReplay,
    repeatInterval,
    text.length,
    letterDelay,
    springDuration,
    overlayDelay,
    overlayDuration,
  ]);

  return (
    <span className={`inline-flex items-center relative select-none ${className}`}>
      <span className="inline-flex items-center">
        {text.split("").map((rawLetter, index) => {
          const letter = rawLetter === " " ? "\u00A0" : rawLetter;
          const imgUrl = letterImages[index % letterImages.length];

          return (
            <motion.span
              key={`${animKey}-${index}`}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className={`${fontSize} ${fontWeight} ${letterSpacing} cursor-pointer relative inline-block py-0.5 leading-none`}
              initial={{
                scale: 0,
                opacity: 0,
              }}
              animate={{
                scale: 1,
                opacity: 1,
              }}
              transition={{
                delay: index * letterDelay,
                type: "spring",
                damping: 9,
                stiffness: 220,
                mass: 0.7,
              }}
            >
              {/* Base text layer */}
              <motion.span
                className={`absolute inset-0 ${textColor} flex items-center justify-center`}
                animate={{
                  opacity: hoveredIndex === index ? 0 : 1,
                }}
                transition={{ duration: 0.12 }}
              >
                {letter}
              </motion.span>

              {/* Image text layer with background panning */}
              <motion.span
                className="text-transparent bg-clip-text bg-cover bg-no-repeat inline-flex items-center justify-center"
                animate={{
                  opacity: hoveredIndex === index ? 1 : 0,
                  backgroundPosition: hoveredIndex === index ? "15% center" : "0% center",
                }}
                transition={{
                  opacity: { duration: 0.12 },
                  backgroundPosition: {
                    duration: 2.5,
                    ease: "easeInOut",
                  },
                }}
                style={{
                  backgroundImage: `url('${imgUrl}')`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {letter}
              </motion.span>

              {/* Overlay text layer that sweeps across each letter */}
              {showOverlayText && (
                <motion.span
                  className={`absolute inset-0 ${overlayColor} pointer-events-none flex items-center justify-center`}
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{
                    delay: index * overlayDelay,
                    duration: overlayDuration,
                    times: [0, 0.1, 0.7, 1],
                    ease: "easeInOut",
                  }}
                >
                  {letter}
                </motion.span>
              )}
            </motion.span>
          );
        })}
      </span>
    </span>
  );
}

export default RevealText;
