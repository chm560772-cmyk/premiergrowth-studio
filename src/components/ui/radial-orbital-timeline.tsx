"use client";

import { useState, useEffect, useRef } from "react";
import { ArrowRight, Link as LinkIcon, Zap, RotateCw, Pause, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface TimelineItem {
  id: number;
  title: string;
  date: string;
  content: string;
  category: string;
  icon: React.ElementType;
  relatedIds: number[];
  status: "completed" | "in-progress" | "pending";
  energy: number;
}

export interface RadialOrbitalTimelineProps {
  timelineData: TimelineItem[];
  className?: string;
}

export default function RadialOrbitalTimeline({
  timelineData,
  className,
}: RadialOrbitalTimelineProps) {
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>({});
  const [viewMode] = useState<"orbital">("orbital");
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [pulseEffect, setPulseEffect] = useState<Record<number, boolean>>({});
  const [centerOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [activeNodeId, setActiveNodeId] = useState<number | null>(null);
  const [radius, setRadius] = useState<number>(285);
  const [isVisible, setIsVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Pause rotation loop when offscreen or hidden in background tab
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting && !document.hidden);
      },
      { rootMargin: "150px 0px" }
    );
    observer.observe(el);

    const onVis = () => setIsVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Responsive radius: bigger circle on desktop, adapted for tablet/mobile
  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== "undefined") {
        if (window.innerWidth < 420) {
          setRadius(130);
        } else if (window.innerWidth < 640) {
          setRadius(155);
        } else if (window.innerWidth < 1024) {
          setRadius(230);
        } else {
          setRadius(290);
        }
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === containerRef.current || e.target === orbitRef.current) {
      setExpandedItems({});
      setActiveNodeId(null);
      setPulseEffect({});
      setAutoRotate(true);
    }
  };

  const toggleItem = (id: number) => {
    setExpandedItems((prev) => {
      const newState = { ...prev };
      Object.keys(newState).forEach((key) => {
        if (parseInt(key) !== id) {
          newState[parseInt(key)] = false;
        }
      });

      newState[id] = !prev[id];

      if (!prev[id]) {
        setActiveNodeId(id);
        setAutoRotate(false);

        const relatedItems = getRelatedItems(id);
        const newPulseEffect: Record<number, boolean> = {};
        relatedItems.forEach((relId) => {
          newPulseEffect[relId] = true;
        });
        setPulseEffect(newPulseEffect);

        centerViewOnNode(id);
      } else {
        setActiveNodeId(null);
        setAutoRotate(true);
        setPulseEffect({});
      }

      return newState;
    });
  };

  // rAF-based rotation: capped at 20fps, zero timer drift, browser-throttled when hidden
  useEffect(() => {
    if (!autoRotate || viewMode !== "orbital" || !isVisible) return;
    let raf = 0;
    let lastTime = 0;
    const FRAME_MS = 1000 / 20; // 20 fps cap
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - lastTime < FRAME_MS) return;
      lastTime = now;
      setRotationAngle((prev) => Number(((prev + 0.25) % 360).toFixed(3)));
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoRotate, viewMode, isVisible]);

  const centerViewOnNode = (nodeId: number) => {
    if (viewMode !== "orbital" || !nodeRefs.current[nodeId]) return;

    const nodeIndex = timelineData.findIndex((item) => item.id === nodeId);
    const totalNodes = timelineData.length;
    const targetAngle = (nodeIndex / totalNodes) * 360;

    setRotationAngle(270 - targetAngle);
  };

  const calculateNodePosition = (index: number, total: number) => {
    const angle = ((index / total) * 360 + rotationAngle) % 360;
    const radian = (angle * Math.PI) / 180;

    const x = radius * Math.cos(radian) + centerOffset.x;
    const y = radius * Math.sin(radian) + centerOffset.y;

    const zIndex = Math.round(100 + 50 * Math.cos(radian));
    const opacity = Math.max(
      0.55,
      Math.min(1, 0.55 + 0.45 * ((1 + Math.sin(radian)) / 2))
    );

    return { x, y, angle, zIndex, opacity };
  };

  const getRelatedItems = (itemId: number): number[] => {
    const currentItem = timelineData.find((item) => item.id === itemId);
    return currentItem ? currentItem.relatedIds : [];
  };

  const isRelatedToActive = (itemId: number): boolean => {
    if (!activeNodeId) return false;
    const relatedItems = getRelatedItems(activeNodeId);
    return relatedItems.includes(itemId);
  };

  const getStatusStyles = (status: TimelineItem["status"]): string => {
    switch (status) {
      case "completed":
        return "text-emerald-700 bg-emerald-50 border-emerald-300 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-600/40";
      case "in-progress":
        return "text-blue-700 bg-blue-50 border-blue-300 dark:text-blue-300 dark:bg-blue-950/60 dark:border-blue-600/40";
      case "pending":
        return "text-purple-700 bg-purple-50 border-purple-300 dark:text-purple-300 dark:bg-purple-950/60 dark:border-purple-600/40";
      default:
        return "text-muted-foreground bg-muted border-border";
    }
  };

  return (
    <div
      className={cn(
        "w-full min-h-[580px] sm:min-h-[720px] h-[600px] sm:h-[760px] flex flex-col items-center justify-center relative select-none bg-transparent overflow-hidden sm:overflow-visible",
        className
      )}
      ref={containerRef}
      onClick={handleContainerClick}
    >
      {/* Interactive Main Orbit Arena */}
      <div className="relative w-full max-w-5xl h-full flex items-center justify-center">
        <div
          className="absolute w-full h-full flex items-center justify-center"
          ref={orbitRef}
          style={{
            perspective: "1000px",
            transform: `translate(${centerOffset.x}px, ${centerOffset.y}px)`,
          }}
        >
          {/* Core Central Pulsing Star */}
          <div className="absolute w-18 h-18 rounded-full bg-gradient-to-br from-purple-500 via-blue-500 to-teal-400 animate-pulse flex items-center justify-center z-10 shadow-xl shadow-indigo-500/25">
            <div className="absolute w-24 h-24 rounded-full border border-foreground/20 dark:border-white/30 animate-ping opacity-50" />
            <div
              className="absolute w-28 h-28 rounded-full border border-foreground/10 dark:border-white/20 animate-ping opacity-30"
              style={{ animationDelay: "0.5s" }}
            />
            <div className="w-9 h-9 rounded-full bg-background/90 dark:bg-white/85 backdrop-blur-md shadow-inner flex items-center justify-center">
              <RotateCw className={cn("size-4 text-primary dark:text-zinc-900 transition-transform duration-700", autoRotate && "animate-spin")} style={{ animationDuration: "6s" }} />
            </div>
          </div>

          {/* Primary Orbit Track Ring — Enlarged */}
          <div
            className="absolute rounded-full border border-foreground/20 dark:border-white/20 pointer-events-none transition-all duration-300 shadow-[0_0_15px_rgba(125,132,239,0.08)]"
            style={{ width: `${radius * 2}px`, height: `${radius * 2}px` }}
          />

          {/* Secondary Outer Guide Track */}
          <div
            className="absolute rounded-full border border-dashed border-foreground/15 dark:border-white/10 pointer-events-none opacity-60 transition-all duration-300"
            style={{ width: `${radius * 2 + 80}px`, height: `${radius * 2 + 80}px` }}
          />

          {/* Tertiary Inner Orbit Guide */}
          <div
            className="absolute rounded-full border border-dotted border-foreground/10 dark:border-white/10 pointer-events-none opacity-40 transition-all duration-300"
            style={{ width: `${Math.max(120, radius * 2 - 140)}px`, height: `${Math.max(120, radius * 2 - 140)}px` }}
          />

          {/* Orbit Nodes */}
          {timelineData.map((item, index) => {
            const position = calculateNodePosition(index, timelineData.length);
            const isExpanded = expandedItems[item.id];
            const isRelated = isRelatedToActive(item.id);
            const isPulsing = pulseEffect[item.id];
            const Icon = item.icon;

            const nodeStyle = {
              transform: `translate(${position.x}px, ${position.y}px)`,
              zIndex: isExpanded ? 200 : position.zIndex,
              opacity: isExpanded ? 1 : position.opacity,
            };

            return (
              <div
                key={item.id}
                ref={(el) => (nodeRefs.current[item.id] = el)}
                className="absolute transition-all duration-700 cursor-pointer"
                style={nodeStyle}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleItem(item.id);
                }}
              >
                {/* Orbital Energy Aura */}
                <div
                  className={`absolute rounded-full -inset-1 pointer-events-none ${
                    isPulsing ? "animate-pulse duration-1000" : ""
                  }`}
                  style={{
                    background: `radial-gradient(circle, rgba(125,132,239,0.35) 0%, rgba(125,132,239,0) 70%)`,
                    width: `${item.energy * 0.5 + 44}px`,
                    height: `${item.energy * 0.5 + 44}px`,
                    left: `-${(item.energy * 0.5 + 44 - 48) / 2}px`,
                    top: `-${(item.energy * 0.5 + 44 - 48) / 2}px`,
                  }}
                />

                {/* Node Orb */}
                <div
                  className={`
                    size-12 rounded-full flex items-center justify-center
                    border-2 transition-all duration-300 transform
                    ${
                      isExpanded
                        ? "bg-primary text-primary-foreground border-primary shadow-2xl shadow-primary/40 ring-4 ring-primary/30 scale-150"
                        : isRelated
                        ? "bg-primary/20 text-primary border-primary animate-pulse"
                        : "bg-card/90 dark:bg-zinc-900/90 text-foreground dark:text-zinc-100 border-foreground/20 dark:border-white/30 shadow-lg hover:border-primary hover:scale-115 backdrop-blur-md"
                    }
                  `}
                >
                  <Icon size={20} />
                </div>

                {/* Node Title Label */}
                <div
                  className={`
                    absolute top-14 left-1/2 -translate-x-1/2 whitespace-nowrap
                    text-xs font-semibold tracking-wider text-center
                    transition-all duration-300 px-2.5 py-0.5 rounded-lg
                    ${
                      isExpanded
                        ? "text-primary dark:text-white font-bold scale-125 bg-background/90 dark:bg-black/75 shadow-md border border-border/40"
                        : "text-foreground/85 dark:text-white/80 bg-background/70 dark:bg-black/40 backdrop-blur-md border border-border/20"
                    }
                  `}
                >
                  {item.title}
                </div>

                {/* Expanded Skill Detail Card */}
                {isExpanded && (
                  <Card className="absolute top-16 sm:top-24 left-1/2 -translate-x-1/2 w-[calc(100vw-40px)] max-w-xs sm:w-84 bg-card/95 dark:bg-zinc-950/95 backdrop-blur-2xl border border-border dark:border-white/20 shadow-2xl text-card-foreground dark:text-white overflow-visible z-50 rounded-2xl animate-in fade-in zoom-in-95 duration-200">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-0.5 h-3 bg-primary dark:bg-white/60" />
                    <CardHeader className="pb-2.5 pt-4 px-4 sm:px-5">
                      <div className="flex justify-between items-center gap-2">
                        <Badge
                          variant="outline"
                          className={cn("px-2.5 py-0.5 text-[11px] font-semibold border", getStatusStyles(item.status))}
                        >
                          {item.status === "completed"
                            ? "CORE DOMAIN"
                            : item.status === "in-progress"
                            ? "ACTIVE EXPERTISE"
                            : "EXPANDING"}
                        </Badge>
                        <span className="text-[11px] font-mono text-muted-foreground dark:text-white/50">
                          {item.date}
                        </span>
                      </div>
                      <CardTitle className="text-base font-semibold mt-2 text-foreground dark:text-white flex items-center gap-2">
                        <Icon className="size-4 text-primary" />
                        {item.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-xs text-muted-foreground dark:text-white/80 px-4 sm:px-5 pb-5 space-y-3.5">
                      <p className="leading-relaxed">{item.content}</p>

                      {/* Proficiency Energy Level */}
                      <div className="pt-2.5 border-t border-border/40 dark:border-white/10">
                        <div className="flex justify-between items-center text-xs mb-1.5">
                          <span className="flex items-center text-foreground dark:text-white/90 font-medium text-[11px]">
                            <Zap size={11} className="mr-1 text-amber-500" />
                            Proficiency & Depth
                          </span>
                          <span className="font-mono text-primary dark:text-white font-semibold">{item.energy}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-muted dark:bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                            style={{ width: `${item.energy}%` }}
                          />
                        </div>
                      </div>

                      {/* Connected Nodes */}
                      {item.relatedIds.length > 0 && (
                        <div className="pt-2.5 border-t border-border/40 dark:border-white/10">
                          <div className="flex items-center mb-1.5">
                            <LinkIcon size={10} className="text-muted-foreground dark:text-white/70 mr-1" />
                            <h4 className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground dark:text-white/70">
                              Connected Skill Nodes
                            </h4>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {item.relatedIds.map((relatedId) => {
                              const relatedItem = timelineData.find((i) => i.id === relatedId);
                              if (!relatedItem) return null;
                              return (
                                <Button
                                  key={relatedId}
                                  variant="outline"
                                  size="sm"
                                  className="h-6 px-2 text-[11px] rounded-lg border-border dark:border-white/20 bg-background/60 dark:bg-white/5 hover:bg-primary hover:text-primary-foreground dark:hover:bg-white/15 text-foreground dark:text-white transition-all"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleItem(relatedId);
                                  }}
                                >
                                  {relatedItem.title}
                                  <ArrowRight size={9} className="ml-1 opacity-70" />
                                </Button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Interactive HUD Bar */}
      <div className="w-full max-w-4xl mx-auto mt-2 px-4 flex items-center justify-between text-xs text-muted-foreground dark:text-white/60 pointer-events-auto">
        <span className="text-[11px] font-mono flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-primary animate-ping" />
          Click any node to inspect technical depth
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setAutoRotate(!autoRotate)}
          className="h-7 text-xs px-2.5 rounded-full border-border/60 bg-background/70 dark:bg-black/60 backdrop-blur-md hover:bg-muted text-foreground dark:text-white"
        >
          {autoRotate ? (
            <>
              <Pause className="size-3 mr-1" /> Pause Orbit
            </>
          ) : (
            <>
              <Play className="size-3 mr-1" /> Resume Orbit
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
