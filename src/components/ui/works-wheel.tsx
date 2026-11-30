"use client";

// A portfolio index built as a wheel you turn.
//
// At rest the work sits in a ring around a title, each card tangent to the
// circle. The first notch of scroll blows the ring open into a vertical drum:
// the card at the front lies flat and full size, the ones above and below
// rotate away into hard perspective and run off the top and bottom of the
// frame. Keep turning and the drum carries the next piece round to the front.
//
// The whole thing is one number - `turn` - read by a single rAF pass that writes
// transforms straight to the DOM. 0 is the ring, 1 is the drum with item 0 at
// the front, and every whole number after that is one more item turned past.
import * as React from "react";

import { cn } from "@/lib/utils";

export interface WorksWheelItem {
  /** Project name. Shown beside the front card and in the index. */
  title: string;
  /** Cover art. Any src an <img> takes. */
  image: string;
  /** Video src for video cards (mp4 / webm). */
  video?: string;
  /** Where the card links to. Omit for a wheel that only browses. */
  href?: string;
  /** Sub-category or domain tag. */
  tag?: string;
  /** Detailed description of the work shown in the image. */
  description?: string;
  /** Key metric or outcome badge (e.g. Sales +120%). */
  stats?: string;
  /** Case study details for interactive modal */
  timeline?: string;
  techStack?: string[];
  challenge?: string;
  solution?: string;
  outcomes?: string[];
}

export interface WorksWheelProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "children"
> {
  items: WorksWheelItem[];
  /** Sits in the middle of the ring. @default undefined */
  label?: string;
  /** Label on the card's hover affordance. Omit to drop it. @default undefined */
  action?: string;
  /** Callback when a card is clicked (without dragging). */
  onSelectItem?: (item: WorksWheelItem, index: number) => void;
}

/* Geometry — balanced for a stage of ~600–750px height.
   Card fills roughly 40% of stage height → visually prominent.
   LENS/DRUM = 7.5/1.6 ≈ 4.7 → perspective magnification ≤ 1.27× (no blowout).  */
const CARD_H = 0.40;      // card height as fraction of stage height
const CARD_MAX_W = 0.36;  // max card width as fraction of stage width
const CARD_RATIO = 1.12;  // width / height — accommodates square mockups without cropping
const STEP = 45;          // degrees between drum slots
const DRUM = 1.6;         // drum radius in card-heights
const LENS = 7.5;         // perspective distance — LENS/DRUM ≈ 4.7 → safe zoom
const BOW = 0;
const TITLE = 0.09;       // ring-label font, relative to cardH
const INDEX = 0.055;      // right-side index font — big enough to read comfortably
const CULL = 1.8;

const WHEEL_UNITS = 900;
const DRAG_UNITS = 420;
const SETTLE = 140;
const EASE = 0.11;

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Stage = { w: number; h: number };

const rad = (deg: number) => (deg * Math.PI) / 180;

/**
 * Blends ring ↔ drum in a single CSS transform string.
 * Ring  (m=0): cards sit on a flat circular orbit around the centre label.
 *              Uses true sin/cos so spacing is always even regardless of count.
 * Drum  (m=1): cards stack on a vertical perspective cylinder.
 *              The front card (d=0) sits at Z=+drumR (closest to viewer).
 *              Neighbours rotate away on rotateX and recede in Z automatically
 *              because rotateX is applied AFTER translateZ in the transform chain.
 */
function place(
  ringDeg: number,   // angular position on the ring  (degrees, 0 = top)
  drumDeg: number,   // angular position on the drum  (d × STEP, 0 = front)
  ringR: number,
  drumR: number,
  _bow: number,      // unused — wheel-level shift replaces per-card bow
  m: number,
) {
  const theta = rad(ringDeg);

  // --- ring state ---
  // Cards orbit at their natural positions, staying upright (no rotateZ forced by parent).
  const ringX = Math.sin(theta) * ringR;
  const ringY = -Math.cos(theta) * ringR;
  // A very gentle tilt (max ±6°) gives a floating feel without inverting bottom cards.
  const ringTiltZ = Math.sin(theta) * 6;

  // --- drum state ---
  // rotateX tilts the card away and CSS perspective naturally shrinks it.
  // translateZ is kept at 0 per-card; instead the wheel container itself
  // is pushed back so the front card ends up at the natural viewing distance.
  const drumY = 0;
  const drumTiltX = drumDeg;      // e.g. 0° front, 45° next, 90° side, …

  // Interpolate position + tilts
  const x = lerp(ringX, 0, m);           // drum cards are centred horizontally (wheel shifts)
  const y = lerp(ringY, drumY, m);
  const tz = lerp(0, drumR, m) * Math.cos(rad(drumDeg));  // perspective depth per slot
  const rotX = lerp(0, drumTiltX, m);
  const rotZ = lerp(ringTiltZ, 0, m);

  return (
    `translate3d(${x}px, ${y}px, ${tz}px)` +
    ` rotateX(${rotX}deg)` +
    ` rotateZ(${rotZ}deg)`
  );
}

export function WorksWheel({
  items,
  label = "Works '26",
  action = "View",
  onSelectItem,
  className,
  ...props
}: WorksWheelProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const wheelRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLElement | null)[]>([]);
  const labelRef = React.useRef<HTMLDivElement>(null);
  const orbitRef = React.useRef<HTMLDivElement>(null);
  const restGuideRef = React.useRef<HTMLDivElement>(null);
  const titleRef = React.useRef<HTMLDivElement>(null);

  // The wheel's position, and where it is heading. Only `active` is state -
  // everything else is written to the DOM, so turning the wheel is not a render.
  const turn = React.useRef(0);
  const target = React.useRef(0);
  const [active, setActive] = React.useState(0);
  const [stage, setStage] = React.useState<Stage>({ w: 0, h: 0 });

  const count = items.length;
  const last = Math.max(count - 1, 0);

  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduced(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const read = () => setStage({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const metrics = React.useMemo(() => {
    const { w, h } = stage;
    const cardW = Math.min(h * CARD_H * CARD_RATIO, w * CARD_MAX_W);
    const cardH = cardW / CARD_RATIO;
    const drumR = cardH * DRUM;

    // Ring orbit: sized so scaled-down cards form a tight, balanced circle.
    // With ringScale 0.55, effective card size ≈ cardH*0.55 and they orbit at ringR.
    const ringRadius = Math.min(h * 0.26, w * 0.22);
    const ringScale = count <= 5 ? 0.52 : clamp(
      (((2 * Math.PI * ringRadius) / count) * 0.9) / (cardW || 1), 0.18, 0.88
    );
    const ringR = ringRadius;

    return {
      cardW,
      cardH,
      ringR,
      ringScale,
      drumR,
      bow: 0,
      depth: cardH * LENS,
      title: cardH * TITLE,
      index: cardH * INDEX,
    };
  }, [stage, count]);

  // ── drag-click discrimination ──────────────────────────────────────────────
  // Track how far the pointer moved; if it barely moved it's a click, not a drag.
  const dragStartY = React.useRef<number | null>(null);
  const dragDelta  = React.useRef(0);
  const CLICK_SLOP = 6; // px — treat moves smaller than this as a click
  const [isVisible, setIsVisible] = React.useState(true);

  React.useEffect(() => {
    const el = wheelRef.current?.parentElement;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting && !document.hidden);
      },
      { rootMargin: "150px 0px" }
    );
    observer.observe(el);

    const onVis = () => {
      setIsVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // One pass per frame: ease toward the target, then write every transform.
  React.useEffect(() => {
    if (!stage.h || !isVisible) return;
    let frame = 0;
    const { ringR, ringScale, drumR, bow, cardW } = metrics;

    const draw = () => {
      frame = requestAnimationFrame(draw);
      const gap = target.current - turn.current;
      if (Math.abs(gap) < 0.0005) turn.current = target.current;
      else turn.current += gap * (reduced ? 1 : EASE);

      const t = turn.current;
      const m = clamp(t, 0, 1);
      const pos = Math.max(0, t - 1);

      // Shift right in drum mode so front card occupies the right half clearly,
      // leaving the left half clean for the explanation text.
      const shiftX = Math.min(160, Math.max(80, stage.w * 0.13));
      if (wheelRef.current) {
        wheelRef.current.style.transform = `translate3d(${m * shiftX}px, 0, 0)`;
      }

      for (let i = 0; i < count; i++) {
        const d = i - pos;
        const drumDeg = d * STEP;
        const card = cardRefs.current[i];
        if (card) {
          card.style.transform = place(
            d * (360 / count),
            drumDeg,
            ringR,
            drumR,
            bow,
            m,
          );
          // Hide cards that have rotated far around the back of the drum
          card.style.opacity = m > 0.5 && Math.abs(d) > CULL ? "0" : "1";
          // Higher z-index for the card closest to the viewer (d ≈ 0)
          card.style.zIndex = String(Math.round(100 - Math.abs(d) * 10));
          // Pointer-events: only the front card (d closest to 0) is clickable in drum mode
          card.style.pointerEvents = (m < 0.5 || Math.abs(d) < 0.6) ? "auto" : "none";
        }
        const face = card?.firstElementChild as HTMLElement | null;
        if (face) face.style.transform = `scale(${lerp(ringScale, 1, m)})`;
      }

      if (labelRef.current) labelRef.current.style.opacity = String(1 - m);
      if (orbitRef.current) orbitRef.current.style.opacity = String(1 - m);
      if (restGuideRef.current) {
        restGuideRef.current.style.opacity = String(1 - m);
        restGuideRef.current.style.pointerEvents = m > 0.2 ? "none" : "auto";
      }
      if (titleRef.current) titleRef.current.style.opacity = String(m);
      const near = clamp(Math.round(pos), 0, last);
      setActive((prev) => (prev === near ? prev : near));
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [metrics, stage.h, stage.w, count, last, reduced, isVisible]);

  const to = React.useCallback(
    (next: number) => {
      target.current = clamp(next, 0, last + 1);
    },
    [last],
  );

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      const next = target.current + event.deltaY / WHEEL_UNITS;
      if (next > 0 && next < last + 1) event.preventDefault();
      to(next);
      window.clearTimeout(settling.current);
      settling.current = window.setTimeout(
        () => to(Math.round(target.current)),
        SETTLE,
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(settling.current);
    };
  }, [to, last]);

  const drag = React.useRef<number | null>(null);
  const settling = React.useRef(0);

  return (
    <section
      aria-label={label}
      className={cn(
        "text-foreground relative h-full min-h-[24rem] w-full overflow-hidden select-none bg-transparent",
        className,
      )}
      {...props}
    >
      <div
        ref={stageRef}
        tabIndex={0}
        role="listbox"
        aria-label={label}
        aria-activedescendant={`works-wheel-${active}`}
        className="focus-visible:outline-foreground absolute inset-0 cursor-grab touch-pan-x outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 active:cursor-grabbing"
        style={{ perspective: `${metrics.depth}px` }}
        onPointerDown={(event) => {
          dragStartY.current = event.clientY;
          dragDelta.current = 0;
          drag.current = event.clientY;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (drag.current === null) return;
          const dy = drag.current - event.clientY;
          dragDelta.current += Math.abs(dy);
          to(target.current + dy / DRAG_UNITS);
          drag.current = event.clientY;
        }}
        onPointerUp={(event) => {
          // If total movement was tiny, treat as a click — let it bubble to the card/link
          if (dragDelta.current <= CLICK_SLOP) {
            drag.current = null;
            dragStartY.current = null;
            return; // don't settle, let click propagate
          }
          drag.current = null;
          dragStartY.current = null;
          if (target.current > 1) to(Math.round(target.current));
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") to(Math.round(target.current) + 1);
          else if (event.key === "ArrowUp") to(Math.round(target.current) - 1);
          else return;
          event.preventDefault();
        }}
      >
        <div
          ref={wheelRef}
          className="absolute top-1/2 left-1/2 [transform-style:preserve-3d] will-change-transform"
        >
          {items.map((item, i) => {
            const Tag = (item.href && !onSelectItem ? "a" : "div") as "a";
            return (
              <React.Fragment key={item.title}>
                <Tag
                  id={`works-wheel-${i}`}
                  role="option"
                  aria-selected={i === active}
                  href={onSelectItem ? undefined : item.href}
                  onClick={(e: React.MouseEvent) => {
                    if (dragDelta.current >= CLICK_SLOP) {
                      e.preventDefault();
                      return;
                    }
                    if (onSelectItem) {
                      e.preventDefault();
                      onSelectItem(item, i);
                    }
                  }}
                  ref={(node: HTMLElement | null) => {
                    cardRefs.current[i] = node;
                  }}
                  className="group absolute [backface-visibility:hidden] cursor-pointer"
                  style={{
                    width: metrics.cardW,
                    height: metrics.cardH,
                    marginLeft: -metrics.cardW / 2,
                    marginTop: -metrics.cardH / 2,
                  }}
                >
                  <span className="relative block size-full overflow-hidden rounded-2xl border border-white/10 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.6)] bg-zinc-950">
                    {item.video || (item.image && (item.image.endsWith(".mp4") || item.image.endsWith(".webm"))) ? (
                      <video
                        src={item.video || item.image}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        className="size-full object-cover object-center select-none pointer-events-none"
                      />
                    ) : (
                      <img
                        src={item.image}
                        alt={item.title}
                        draggable={false}
                        className="size-full object-cover object-center select-none"
                      />
                    )}
                    {/* Subtle gradient overlay at bottom for legibility */}
                    <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
                    {action && item.href ? (
                      <span className="bg-white/90 text-zinc-900 pointer-events-none absolute right-3 bottom-3 flex translate-y-1 items-center gap-1.5 rounded-full px-3 py-1 text-[0.72rem] font-semibold opacity-0 backdrop-blur-md transition-all group-hover:translate-y-0 group-hover:opacity-100 shadow-lg">
                        <svg viewBox="0 0 12 12" className="size-2.5" aria-hidden="true">
                          <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        {action}
                      </span>
                    ) : null}
                  </span>
                </Tag>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Luxury astronomical circular orbit track at rest */}
      <div
        ref={orbitRef}
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0 transition-opacity duration-300"
        style={{
          width: metrics.ringR * 2 + 30,
          height: metrics.ringR * 2 + 30,
        }}
      >
        <svg className="size-full overflow-visible" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="48"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeDasharray="3 3.5"
            className="text-foreground/20 dark:text-white/20"
          />
          <circle
            cx="50"
            cy="50"
            r="36"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.5"
            strokeDasharray="2 4"
            className="text-primary/35"
          />
          {[45, 135, 225, 315].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 50 50)`}>
              <circle cx="50" cy="2" r="1.6" className="fill-primary/70" />
            </g>
          ))}
        </svg>
      </div>

      {/* Central ring label at rest */}
      <div
        ref={labelRef}
        className="pointer-events-none absolute inset-0 grid place-items-center tracking-tight font-serif z-10"
      >
        <div className="flex flex-col items-center justify-center gap-1.5 text-center px-4">
          <span
            className="font-normal text-foreground leading-none tracking-tight"
            style={{ fontSize: Math.max(metrics.title, 18), fontFamily: "var(--font-dm-serif), Georgia, serif" }}
          >
            {label}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono tracking-widest uppercase text-primary">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Turn 3D Wheel
          </span>
        </div>
      </div>

      {/* Rest state guidance card in the open upper-left quadrant — completely separated from the cards */}
      <div
        ref={restGuideRef}
        className="absolute top-4 sm:top-6 left-3 sm:left-6 max-w-[260px] sm:max-w-[290px] z-30 transition-opacity duration-300 pointer-events-auto"
      >
        <div className="p-4 sm:p-5 rounded-2xl border border-foreground/15 dark:border-white/10 bg-card/80 dark:bg-zinc-900/85 backdrop-blur-md shadow-sm">
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-primary mb-1.5 flex items-center gap-1.5 font-medium">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            // Live Development
          </div>
          <h4
            className="text-base sm:text-lg font-normal leading-snug mb-1.5 text-foreground"
            style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
          >
            Want to see complete progress?
          </h4>
          <p className="text-xs text-muted-foreground leading-relaxed mb-3.5 font-sans">
            Each project is actively in development. If you&apos;d like to inspect source architecture, see private live builds, or discuss your custom product, let&apos;s connect.
          </p>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-foreground text-background text-xs font-medium hover:opacity-90 transition-all shadow-sm group"
          >
            <span>Contact Me</span>
            <svg viewBox="0 0 12 12" className="size-2.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true">
              <path d="M2.5 6h7M6.5 2.5l3.5 3.5-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>
        </div>
      </div>

      {/* Side explanation on the left in drum mode: dedicated safety zone with zero overlap! */}
      <div
        ref={titleRef}
        className="pointer-events-none absolute top-1/2 left-[5%] sm:left-[7%] -translate-y-1/2 tracking-tight opacity-0 max-w-[260px] sm:max-w-[300px] lg:max-w-[360px] z-40 transition-opacity duration-300"
      >
        {items[active]?.tag && (
          <div className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-primary mb-2 opacity-90">
            {items[active]?.tag}
          </div>
        )}
        <h3
          className="font-normal pt-serif leading-[1.1] mb-3 text-foreground text-xl sm:text-2xl lg:text-3xl"
          style={{
            fontFamily: "var(--font-dm-serif), Georgia, serif",
          }}
        >
          {items[active]?.title}
        </h3>
        {items[active]?.description && (
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-sans mb-3.5 line-clamp-4">
            {items[active]?.description}
          </p>
        )}
        {items[active]?.stats && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-foreground/15 dark:border-white/15 bg-background/90 dark:bg-zinc-900/90 backdrop-blur-md text-[11px] font-mono text-primary shadow-sm">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {items[active]?.stats}
          </div>
        )}
        {onSelectItem && items[active] && (
          <div className="mt-4 pointer-events-auto">
            <button
              type="button"
              onClick={() => onSelectItem(items[active], active)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-foreground text-background text-xs font-medium hover:opacity-90 transition-all shadow-md cursor-pointer"
            >
              <span>Inspect Case Study</span>
              <svg viewBox="0 0 12 12" className="size-2.5" aria-hidden="true">
                <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Right side project index list */}
      <ol
        className="text-muted-foreground absolute top-[7.5%] right-[2.5%] text-right leading-[1.75] z-30"
        style={{ fontSize: metrics.index }}
      >
        {items.map((item, i) => (
          <li key={item.title}>
            <button
              type="button"
              onClick={() => to(i + 1)}
              className={cn(
                "focus-visible:outline-foreground cursor-pointer transition-colors outline-none focus-visible:outline-1",
                i === active && "text-foreground font-medium",
              )}
            >
              {item.title}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default WorksWheel;
