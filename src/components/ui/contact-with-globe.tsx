"use client";

import * as React from "react";
import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ArrowRight, Mail, Phone, Headphones, Move, Compass, CheckCircle2, Sparkles, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildWhatsAppTicketUrl } from "@/lib/whatsapp-config";
import * as SeparatorPrimitive from "@radix-ui/react-separator";
import * as d3 from "d3";
import { feature } from "topojson-client";
import type {
  Topology,
  GeometryCollection,
  GeometryObject,
} from "topojson-specification";
import type { GeoPermissibleObjects } from "d3";
import { useTheme } from "@/components/theme-provider";

const smoothEase = [0.25, 0.1, 0.25, 1] as const;

export const CONTACT_LINKS = [
  {
    icon: Mail,
    label: "hello@premiergrowth.studio",
    href: "mailto:hello@premiergrowth.studio",
  },
  {
    icon: Phone,
    label: "+1 (800) 321 4321",
    href: "tel:+18003214321",
  },
  {
    icon: Headphones,
    label: "support@premiergrowth.studio",
    href: "mailto:support@premiergrowth.studio",
  },
];

interface GlobeWireframeProps {
  width?: number;
  height?: number;
  className?: string;
  strokeColor?: string;
  strokeWidth?: number;
  graticuleColor?: string;
  graticuleOpacity?: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  rotateToLocation?: string | [number, number];
  rotateCities?: string[];
  rotationSpeed?: number;
  initialRotation?: [number, number];
  enableInteraction?: boolean;
  showGraticule?: boolean;
  scale?: number;
  onRotationChange?: (rot: [number, number]) => void;
}

interface GeoFeature {
  type: string;
  geometry: GeometryObject;
  properties: Record<string, unknown>;
}

interface WorldAtlasTopology extends Topology {
  objects: {
    countries: GeometryCollection;
  };
}

export const CITY_BEACONS = [
  { name: "New York", lat: 40.7128, lon: -74.006 },
  { name: "San Francisco", lat: 37.7749, lon: -122.4194 },
  { name: "London", lat: 51.5074, lon: -0.1278 },
  { name: "Dubai", lat: 25.2048, lon: 55.2708 },
  { name: "Tokyo", lat: 35.6762, lon: 139.6503 },
  { name: "Singapore", lat: 1.3521, lon: 103.8198 },
  { name: "Sydney", lat: -33.8688, lon: 151.2093 },
  { name: "Paris", lat: 48.8566, lon: 2.3522 },
];

export function GlobeWireframe({
  width,
  height,
  className = "w-full h-full",
  strokeColor,
  strokeWidth = 0.8,
  graticuleColor,
  graticuleOpacity = 0.16,
  autoRotate = true,
  autoRotateSpeed = 0.35,
  rotateToLocation,
  rotateCities = [],
  rotationSpeed = 3000,
  initialRotation = [-35, -18],
  enableInteraction = true,
  showGraticule = true,
  scale = 0.86,
  onRotationChange,
}: GlobeWireframeProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [worldData, setWorldData] = useState<GeoFeature[]>([]);
  const [rotation, setRotation] = useState<[number, number]>(initialRotation);
  const [isDragging, setIsDragging] = useState(false);
  const [lastMouse, setLastMouse] = useState([0, 0]);
  const [isVisible, setIsVisible] = useState(false);
  const rotationAnimFrame = useRef<number | null>(null);
  const rotationStartTime = useRef<number | null>(null);
  const rotationFrom = useRef<[number, number]>([0, 0]);
  const rotationTo = useRef<[number, number]>([0, 0]);
  const animationFrame = useRef<number | null>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const resizeObserver = useRef<ResizeObserver | null>(null);
  const rotationRef = useRef(rotation);
  const lastReportedRot = useRef<[number, number]>([
    Math.round(initialRotation[0]),
    Math.round(initialRotation[1]),
  ]);

  useEffect(() => {
    rotationRef.current = rotation;
    if (onRotationChange) {
      const r0 = Math.round(rotation[0]);
      const r1 = Math.round(rotation[1]);
      if (
        r0 !== lastReportedRot.current[0] ||
        r1 !== lastReportedRot.current[1]
      ) {
        lastReportedRot.current = [r0, r1];
        onRotationChange([r0, r1]);
      }
    }
  }, [rotation, onRotationChange]);

  const useResponsive = !width && !height;
  const finalWidth = useResponsive ? dimensions.width : width || 420;
  const finalHeight = useResponsive ? dimensions.height : height || 420;

  // Responsive observer
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    const updateDimensions = () => {
      if (container && useResponsive) {
        const w = container.offsetWidth || 300;
        const h = container.offsetHeight || w;
        // Keep SVG perfectly square inside container so sphere is never cropped
        const size = Math.max(220, Math.min(w, h > 100 ? h : w));
        setDimensions({ width: size, height: size });
      }
    };

    updateDimensions();

    if (useResponsive) {
      resizeObserver.current = new ResizeObserver(updateDimensions);
      resizeObserver.current.observe(container);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );
    observer.observe(container);

    return () => {
      if (resizeObserver.current) resizeObserver.current.disconnect();
      observer.unobserve(container);
    };
  }, [useResponsive]);

  // Load world atlas topojson
  useEffect(() => {
    const loadWorldData = async () => {
      try {
        let response = await fetch("/countries-110m.json").catch(() => null);
        if (!response || !response.ok) {
          response = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json");
        }
        const world = (await response.json()) as WorldAtlasTopology;
        const countries = feature(world, world.objects.countries)
          .features as GeoFeature[];
        setWorldData(countries);
      } catch (error) {
        console.error("Error loading world data:", error);
      }
    };
    loadWorldData();
  }, []);

  // Smooth auto-rotation
  useEffect(() => {
    if (!autoRotate || !isVisible || isDragging) {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
        animationFrame.current = null;
      }
      return;
    }

    let lastTick = performance.now();
    const rotate = (now: number) => {
      if (now - lastTick >= 33) {
        const dtFactor = Math.min((now - lastTick) / 16.67, 4);
        lastTick = now;
        setRotation((prev) => [(prev[0] + autoRotateSpeed * dtFactor) % 360, prev[1]]);
      }
      animationFrame.current = requestAnimationFrame(rotate);
    };

    animationFrame.current = requestAnimationFrame(rotate);

    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [autoRotate, autoRotateSpeed, isVisible, isDragging]);

  // Animate to target location
  const animateRotationTo = useCallback(
    (target: [number, number], duration = 1200) => {
      if (rotationAnimFrame.current) {
        cancelAnimationFrame(rotationAnimFrame.current);
      }
      rotationFrom.current = rotationRef.current;
      rotationTo.current = target;
      rotationStartTime.current = performance.now();

      const animate = (time: number) => {
        const elapsed = time - (rotationStartTime.current || 0);
        const t = Math.min(elapsed / duration, 1);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        const lon =
          rotationFrom.current[0] +
          (rotationTo.current[0] - rotationFrom.current[0]) * eased;
        const lat =
          rotationFrom.current[1] +
          (rotationTo.current[1] - rotationFrom.current[1]) * eased;

        setRotation([lon, lat]);

        if (t < 1) {
          rotationAnimFrame.current = requestAnimationFrame(animate);
        }
      };

      rotationAnimFrame.current = requestAnimationFrame(animate);
    },
    [],
  );

  useEffect(() => {
    if (!rotateToLocation) return;
    if (Array.isArray(rotateToLocation)) {
      animateRotationTo(rotateToLocation, 1200);
    }
  }, [rotateToLocation, animateRotationTo]);

  // Drag handlers
  const handleMouseDown = (event: React.MouseEvent) => {
    if (!enableInteraction) return;
    setIsDragging(true);
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect) {
      setLastMouse([event.clientX - rect.left, event.clientY - rect.top]);
    }
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (!isDragging || !enableInteraction) return;
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;

    const currentMouse = [event.clientX - rect.left, event.clientY - rect.top];
    const dx = currentMouse[0] - lastMouse[0];
    const dy = currentMouse[1] - lastMouse[1];

    setRotation((prev) => [
      prev[0] + dx * 0.45,
      Math.max(-80, Math.min(80, prev[1] - dy * 0.45)),
    ]);

    setLastMouse(currentMouse);
  };

  const handleMouseUp = () => setIsDragging(false);
  const handleMouseLeave = () => setIsDragging(false);

  // Render SVG D3 Earth
  useEffect(() => {
    if (!svgRef.current || worldData.length === 0 || !isVisible) return;
    if (useResponsive && dimensions.width === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const cx = finalWidth / 2;
    const cy = finalHeight / 2;
    const radius = (Math.min(finalWidth, finalHeight) / 2) * scale;

    // --- DEFS: Atmospheric Glow & Ocean Gradients ---
    const defs = svg.append("defs");

    // Atmospheric halo gradient
    const atmoGrad = defs
      .append("radialGradient")
      .attr("id", "earth-atmo")
      .attr("cx", "50%")
      .attr("cy", "50%")
      .attr("r", "50%");
    atmoGrad
      .append("stop")
      .attr("offset", "76%")
      .attr("stop-color", "#7d84ef")
      .attr("stop-opacity", "0");
    atmoGrad
      .append("stop")
      .attr("offset", "95%")
      .attr("stop-color", "#7d84ef")
      .attr("stop-opacity", isDark ? "0.32" : "0.22");
    atmoGrad
      .append("stop")
      .attr("offset", "100%")
      .attr("stop-color", "#7d84ef")
      .attr("stop-opacity", "0");

    // Ocean sphere gradient
    const oceanGrad = defs
      .append("radialGradient")
      .attr("id", "earth-ocean")
      .attr("cx", "36%")
      .attr("cy", "32%")
      .attr("r", "68%");
    oceanGrad
      .append("stop")
      .attr("offset", "0%")
      .attr("stop-color", isDark ? "#1b1e36" : "#f4f3ef");
    oceanGrad
      .append("stop")
      .attr("offset", "65%")
      .attr("stop-color", isDark ? "#0f1224" : "#e5e2da");
    oceanGrad
      .append("stop")
      .attr("offset", "100%")
      .attr("stop-color", isDark ? "#070812" : "#d8d3c8");

    // D3 Projection
    const projection = d3
      .geoOrthographic()
      .scale(radius)
      .translate([cx, cy])
      .rotate([rotation[0], rotation[1]])
      .clipAngle(90)
      .precision(0.1);

    const path = d3.geoPath().projection(projection);

    // 1. Atmospheric Outer Halo (Renders slightly beyond sphere edge)
    svg
      .append("circle")
      .attr("cx", cx)
      .attr("cy", cy)
      .attr("r", radius * 1.1)
      .attr("fill", "url(#earth-atmo)")
      .attr("pointer-events", "none");

    // 2. Base Ocean Sphere
    svg
      .append("circle")
      .attr("cx", cx)
      .attr("cy", cy)
      .attr("r", radius)
      .attr("fill", "url(#earth-ocean)")
      .attr("stroke", isDark ? "rgba(125, 132, 239, 0.4)" : "rgba(100, 108, 220, 0.3)")
      .attr("stroke-width", 1.2);

    // 3. Graticule (Lat/Long Grid)
    if (showGraticule && graticuleOpacity > 0) {
      try {
        const graticule = d3.geoGraticule10();
        const graticulePath = path(graticule);
        if (graticulePath) {
          svg
            .append("path")
            .datum(graticule)
            .attr("d", graticulePath)
            .attr("fill", "none")
            .attr("stroke", graticuleColor || (isDark ? "#7d84ef" : "#656be0"))
            .attr("stroke-width", 0.65)
            .attr("opacity", isDark ? 0.18 : 0.15)
            .attr("pointer-events", "none");
        }
      } catch (e) {
        console.error("Graticule error:", e);
      }
    }

    // 4. Continents & Landmasses
    const countryFill = isDark
      ? "rgba(125, 132, 239, 0.26)"
      : "rgba(125, 132, 239, 0.22)";
    const countryStroke =
      strokeColor || (isDark ? "rgba(165, 175, 255, 0.75)" : "rgba(90, 98, 210, 0.7)");

    svg
      .selectAll(".country")
      .data(worldData)
      .enter()
      .append("path")
      .attr("class", "country")
      .attr("d", (d) => path(d as unknown as GeoPermissibleObjects) || "")
      .attr("fill", countryFill)
      .attr("stroke", countryStroke)
      .attr("stroke-width", strokeWidth)
      .style("transition", "fill 0.2s ease")
      .on("mouseenter", function () {
        d3.select(this).attr(
          "fill",
          isDark ? "rgba(125, 132, 239, 0.5)" : "rgba(125, 132, 239, 0.42)",
        );
      })
      .on("mouseleave", function () {
        d3.select(this).attr("fill", countryFill);
      });

    // 5. Global City Beacons (Only front-facing hemisphere)
    const centerLon = -rotation[0];
    const centerLat = -rotation[1];

    CITY_BEACONS.forEach((city) => {
      const coord: [number, number] = [city.lon, city.lat];
      const dist = d3.geoDistance(coord, [centerLon, centerLat]);

      // If within visible front hemisphere (< 90 degrees / 1.57 radians)
      if (dist < 1.55) {
        const pt = projection(coord);
        if (pt) {
          const [px, py] = pt;

          // Pulse glow ring
          svg
            .append("circle")
            .attr("cx", px)
            .attr("cy", py)
            .attr("r", 5)
            .attr("fill", "#7d84ef")
            .attr("opacity", 0.35)
            .attr("pointer-events", "none");

          // Core point
          svg
            .append("circle")
            .attr("cx", px)
            .attr("cy", py)
            .attr("r", 2.4)
            .attr("fill", isDark ? "#ffffff" : "#4f55c8")
            .attr("stroke", "#7d84ef")
            .attr("stroke-width", 1);

          // City tag
          svg
            .append("text")
            .attr("x", px + 6)
            .attr("y", py + 3)
            .attr("font-size", 9.5)
            .attr("font-family", "var(--font-space-grotesk), monospace")
            .attr("font-weight", "600")
            .attr("fill", isDark ? "rgba(255,255,255,0.88)" : "#181a24")
            .attr("pointer-events", "none")
            .text(city.name);
        }
      }
    });

    // 6. Sphere Edge Specular Ring (Subtle 3D glass edge reflection)
    svg
      .append("circle")
      .attr("cx", cx)
      .attr("cy", cy)
      .attr("r", radius)
      .attr("fill", "none")
      .attr("stroke", isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(125, 132, 239, 0.3)")
      .attr("stroke-width", 1.2)
      .attr("pointer-events", "none");
  }, [
    worldData,
    rotation,
    isVisible,
    finalWidth,
    finalHeight,
    strokeColor,
    strokeWidth,
    graticuleColor,
    graticuleOpacity,
    showGraticule,
    scale,
    useResponsive,
    dimensions.width,
    isDark,
  ]);

  return (
    <div
      ref={containerRef}
      className={cn("relative flex items-center justify-center", className)}
    >
      <svg
        ref={svgRef}
        width={finalWidth}
        height={finalHeight}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        className={cn(
          "transition-opacity duration-700 select-none block",
          useResponsive ? (dimensions.width > 0 ? "opacity-100" : "opacity-0") : "opacity-100",
        )}
        style={{
          cursor: enableInteraction ? (isDragging ? "grabbing" : "grab") : "default",
          touchAction: "none",
        }}
      />
    </div>
  );
}

export const FormDots = React.forwardRef<
  React.ComponentRef<typeof SeparatorPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>
>(
  (
    { className, orientation = "horizontal", decorative = true, ...props },
    ref,
  ) => {
    const isHorizontal = orientation === "horizontal";
    return (
      <SeparatorPrimitive.Root
        ref={ref}
        decorative={decorative}
        orientation={orientation}
        className={cn(
          "shrink-0 flex items-center justify-center overflow-hidden",
          isHorizontal ? "w-full" : "h-full",
          className,
        )}
        {...props}
      >
        <div
          className={cn("relative", isHorizontal ? "w-full h-4" : "h-full w-4")}
        >
          <div
            className={cn(
              "absolute inset-0 bg-repeat",
              "text-neutral-400 dark:text-white/20",
            )}
            style={{
              backgroundImage:
                "radial-gradient(circle, currentColor 0.8px, transparent 0.8px)",
              backgroundSize: isHorizontal ? "6px 100%" : "100% 6px",
              maskImage: isHorizontal
                ? "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)"
                : "linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)",
            }}
          />
        </div>
      </SeparatorPrimitive.Root>
    );
  },
);
FormDots.displayName = "FormDots";

interface ContactWithGlobeProps {
  id?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  className?: string;
  contactLinks?: Array<{
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    href: string;
  }>;
}

const SERVICE_OPTIONS = [
  "Web Development",
  "Software Development",
  "Mobile App Development",
  "AI & Automation",
  "UI/UX & Graphic Design",
  "SEO & Digital Marketing",
  "Cloud & DevOps",
  "Website Maintenance & Support",
];

const REGION_PRESETS: Array<{ label: string; coords: [number, number] }> = [
  { label: "Global", coords: [-35, -18] },
  { label: "Americas", coords: [100, -20] },
  { label: "Europe & Africa", coords: [-15, -20] },
  { label: "Asia & Gulf", coords: [-75, -22] },
];

export function ContactWithGlobe({
  id = "contact",
  title = "Let's build something extraordinary.",
  subtitle = "// 05 · Get In Touch",
  description = "Have a high-impact product, custom web experience, or intelligent software system in mind? Let's connect and engineer it together.",
  className,
  contactLinks = CONTACT_LINKS,
}: ContactWithGlobeProps) {
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    service: "Web Development",
    message: "",
    website_hp: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [createdTicket, setCreatedTicket] = useState<{
    ticketId: string;
    username: string;
    email: string;
    ticketUrl: string;
    waUrl: string;
  } | null>(null);
  const [reopenMode, setReopenMode] = useState(false);
  const [reopenStep, setReopenStep] = useState<"credentials" | "otp" | "tickets">("credentials");
  const [reopenEmail, setReopenEmail] = useState("");
  const [reopenUsername, setReopenUsername] = useState("");
  const [reopenCode, setReopenCode] = useState("");
  const [reopenBusy, setReopenBusy] = useState(false);
  const [reopenMsg, setReopenMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [foundTickets, setFoundTickets] = useState<
    Array<{ ticketId: string; service: string; status: string; updatedAt: string }>
  >([]);
  const [currentCoords, setCurrentCoords] = useState<[number, number]>([-35, -18]);
  const [targetLocation, setTargetLocation] = useState<[number, number] | undefined>(undefined);

  const handleRequestReopenOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setReopenBusy(true);
    setReopenMsg(null);
    try {
      const res = await fetch("/api/client/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: reopenEmail, username: reopenUsername }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setReopenStep("otp");
        setReopenMsg({
          type: "ok",
          text: data.message || "6-digit verification code sent to your email.",
        });
      } else {
        setReopenMsg({ type: "err", text: data.error || "Could not send code." });
      }
    } catch {
      setReopenMsg({ type: "err", text: "Network error. Please try again." });
    } finally {
      setReopenBusy(false);
    }
  };

  const handleVerifyReopenOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setReopenBusy(true);
    setReopenMsg(null);
    try {
      const res = await fetch("/api/client/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: reopenEmail,
          username: reopenUsername,
          code: reopenCode,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setReopenMsg({ type: "err", text: data.error || "Invalid or expired code." });
        return;
      }

      const tRes = await fetch("/api/client/tickets", { cache: "no-store" });
      const tData = await tRes.json();
      if (tRes.ok && tData.ok && Array.isArray(tData.tickets)) {
        if (tData.tickets.length === 1) {
          window.location.href = `/ticket/${tData.tickets[0].ticketId}`;
          return;
        }
        setFoundTickets(tData.tickets);
        setReopenStep("tickets");
        setReopenMsg(null);
      } else {
        setReopenMsg({ type: "err", text: "Verified, but could not load tickets." });
      }
    } catch {
      setReopenMsg({ type: "err", text: "Network error. Please try again." });
    } finally {
      setReopenBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok && data?.ok && data?.ticketId && data?.requiresOtp) {
        setReopenEmail(formData.email);
        setReopenInfo(data.message || `Ticket #${data.ticketId} created! Verify via OTP below to open your chat.`);
        setMode("reopen");
        setStatus("idle");
        setFormData({
          name: "",
          company: "",
          email: "",
          service: "Web Development",
          message: "",
          website_hp: "",
        });
      } else if (res.ok && data?.ok && data?.ticketId && data?.ticketUrl) {
        const waUrl = buildWhatsAppTicketUrl({
          ticketId: data.ticketId,
          name: formData.name,
          company: formData.company,
          email: formData.email,
          service: formData.service,
          message: formData.message,
        });
        setCreatedTicket({
          ticketId: data.ticketId,
          username: data.username || "",
          email: data.email || formData.email,
          ticketUrl: data.ticketUrl,
          waUrl,
        });
        setStatus("success");
        setFormData({
          name: "",
          company: "",
          email: "",
          service: "Web Development",
          message: "",
          website_hp: "",
        });
      } else {
        setErrorMsg(data?.error || "Something went wrong creating your ticket.");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStatus("error");
    }
  };

  const handleRegionClick = (coords: [number, number]) => {
    setTargetLocation(coords);
  };

  return (
    <section
      id={id}
      className={cn(
        "relative w-full overflow-hidden py-24 transition-colors duration-300",
        className,
      )}
      style={{
        background: "var(--section-bg)",
        color: "var(--section-fg)",
      }}
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col items-center text-center gap-4 mb-14">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: smoothEase }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30"
          >
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs sm:text-sm text-primary font-mono font-medium tracking-wider">
              {subtitle}
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.15, ease: smoothEase }}
            className="text-4xl md:text-5xl lg:text-6xl font-normal tracking-tight text-balance leading-[1.1] text-zinc-900 dark:text-white"
            style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
          >
            {title}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.3, ease: smoothEase }}
            className="text-base text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed"
          >
            {description}
          </motion.p>
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-6xl mx-auto items-stretch">
          
          {/* Left Column: Direct Channels & Interactive 3D Earth Console */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, delay: 0.2, ease: smoothEase }}
            className="lg:col-span-6 flex flex-col gap-6"
          >
            {/* Quick Contact Cards (2x2 Grid) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {contactLinks.map(({ icon: Icon, label, href }, i) => (
                <motion.a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: 0.1 + i * 0.08,
                    ease: smoothEase,
                  }}
                  className="group flex items-center gap-3 p-3.5 rounded-2xl border border-zinc-200/80 dark:border-white/10 bg-white/70 dark:bg-zinc-900/60 backdrop-blur-md hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 shadow-xs"
                >
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 truncate block group-hover:text-primary transition-colors">
                      {label}
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                </motion.a>
              ))}
            </div>

            {/* 3D Earth Showcase Console */}
            <div className="flex-1 min-h-[380px] rounded-3xl border border-zinc-200/90 dark:border-white/10 bg-white/60 dark:bg-zinc-900/50 backdrop-blur-md p-5 flex flex-col justify-between shadow-sm relative overflow-hidden">
              
              {/* Console Top Bar */}
              <div className="flex items-center justify-between z-10">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                  </span>
                  <span className="text-xs font-mono font-medium tracking-wider text-zinc-700 dark:text-zinc-300 uppercase">
                    Interactive 3D Earth
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-500 dark:text-zinc-400 bg-zinc-100/80 dark:bg-zinc-800/80 px-2.5 py-1 rounded-full border border-zinc-200/50 dark:border-zinc-700/50">
                  <Move className="w-3 h-3 text-primary" />
                  <span>Drag to rotate</span>
                </div>
              </div>

              {/* Centered Globe Canvas */}
              <div className="w-full flex-1 flex items-center justify-center my-1 relative">
                <GlobeWireframe
                  className="w-full h-[280px] sm:h-[300px]"
                  scale={0.88}
                  rotateToLocation={targetLocation}
                  onRotationChange={setCurrentCoords}
                />
              </div>

              {/* Console Bottom Bar with Region Quick Jumps */}
              <div className="z-10 flex flex-col gap-2 pt-2 border-t border-zinc-200/60 dark:border-white/10">
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                  <span className="flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-primary" />
                    Focus Orbit:
                  </span>
                  <span>
                    Lon {Math.abs(Math.round(currentCoords[0]))}°
                    {currentCoords[0] >= 0 ? "E" : "W"} · Lat 20°N
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {REGION_PRESETS.map((region) => (
                    <button
                      key={region.label}
                      type="button"
                      onClick={() => handleRegionClick(region.coords)}
                      className="px-2 py-1 text-[11px] font-mono font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-100/60 dark:bg-zinc-800/60 hover:bg-primary hover:text-white dark:hover:bg-primary dark:hover:text-white text-zinc-600 dark:text-zinc-400 transition-colors"
                    >
                      {region.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Direct Message Form */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, delay: 0.35, ease: smoothEase }}
            className="lg:col-span-6 rounded-3xl border border-zinc-200/90 dark:border-white/10 bg-white/80 dark:bg-zinc-900/70 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">
                  {reopenMode ? "Reopen Ticket" : "Send a message"}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReopenMode((v) => !v);
                      setReopenMsg(null);
                      setReopenStep("credentials");
                    }}
                    className="text-xs font-mono text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:border-primary/50 px-2.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-700 transition cursor-pointer"
                  >
                    {reopenMode ? "← New Ticket" : "Reopen Ticket"}
                  </button>
                  <span className="hidden sm:inline-block text-xs font-mono text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20">
                    24h Response
                  </span>
                </div>
              </div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-5">
                {reopenMode
                  ? "Enter your registered email and ticket username to resume your private chat."
                  : "Tell us about your product vision, timeline, and requirements."}
              </p>

              <FormDots className="mb-6" />

              {reopenMode ? (
                <div className="flex flex-col gap-4">
                  {reopenStep === "credentials" && (
                    <form onSubmit={handleRequestReopenOtp} className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          Registered Email <span className="text-primary">*</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={reopenEmail}
                          onChange={(e) => setReopenEmail(e.target.value)}
                          placeholder="alex@company.com"
                          className="w-full bg-zinc-50/80 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          Ticket Username <span className="text-primary">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={reopenUsername}
                          onChange={(e) => setReopenUsername(e.target.value)}
                          placeholder="e.g. alex_a1b2"
                          className="w-full bg-zinc-50/80 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-base sm:text-sm font-mono text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>

                      {reopenMsg && (
                        <div
                          className={cn(
                            "rounded-xl border p-3 text-xs",
                            reopenMsg.type === "err"
                              ? "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
                              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          )}
                        >
                          {reopenMsg.text}
                        </div>
                      )}

                      <Button
                        type="submit"
                        disabled={reopenBusy}
                        className="w-full sm:w-fit h-11 px-7 rounded-xl font-semibold text-sm bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>{reopenBusy ? "Sending Code..." : "Continue to My Tickets"}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </form>
                  )}

                  {reopenStep === "otp" && (
                    <form onSubmit={handleVerifyReopenOtp} className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          6-Digit One-Time Code <span className="text-primary">*</span>
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          required
                          value={reopenCode}
                          onChange={(e) => setReopenCode(e.target.value)}
                          placeholder="000000"
                          className="w-full bg-zinc-50/80 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-3 text-center text-lg tracking-[0.4em] font-mono text-zinc-800 dark:text-zinc-200 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>

                      {reopenMsg && (
                        <div
                          className={cn(
                            "rounded-xl border p-3 text-xs",
                            reopenMsg.type === "err"
                              ? "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
                              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          )}
                        >
                          {reopenMsg.text}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="submit"
                          disabled={reopenBusy}
                          className="h-11 px-7 rounded-xl font-semibold text-sm bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2 cursor-pointer"
                        >
                          <span>{reopenBusy ? "Verifying..." : "Verify & Open Chat"}</span>
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                        <button
                          type="button"
                          onClick={() => {
                            setReopenStep("credentials");
                            setReopenMsg(null);
                          }}
                          className="text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 px-3 py-2 cursor-pointer"
                        >
                          Change email / username
                        </button>
                      </div>
                    </form>
                  )}

                  {reopenStep === "tickets" && (
                    <div className="flex flex-col gap-3">
                      <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Your Private Tickets ({foundTickets.length})
                      </p>
                      {foundTickets.length === 0 ? (
                        <p className="text-xs text-zinc-500">No tickets found for this profile.</p>
                      ) : (
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                          {foundTickets.map((t) => (
                            <a
                              key={t.ticketId}
                              href={`/ticket/${t.ticketId}`}
                              className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/80 dark:bg-zinc-800/60 p-3.5 hover:border-primary/60 transition"
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs font-bold text-primary">
                                    #{t.ticketId}
                                  </span>
                                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-zinc-200/80 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200">
                                    {t.status}
                                  </span>
                                </div>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                                  {t.service}
                                </p>
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                                Open Chat <ArrowRight className="w-3.5 h-3.5" />
                              </span>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* Service Chip Selectors */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Interested Service
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {SERVICE_OPTIONS.map((srv) => {
                      const isSelected = formData.service === srv;
                      return (
                        <button
                          key={srv}
                          type="button"
                          onClick={() => setFormData((p) => ({ ...p, service: srv }))}
                          className={cn(
                            "px-3 py-2 rounded-xl text-xs font-medium border text-left transition-all truncate",
                            isSelected
                              ? "bg-primary text-white border-primary shadow-xs"
                              : "bg-zinc-50/80 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-primary/50",
                          )}
                        >
                          {srv}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Company */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Your Name <span className="text-primary">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="Alex Morgan"
                      className="w-full bg-zinc-50/80 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Company
                    </label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, company: e.target.value }))
                      }
                      placeholder="Acme Studio"
                      className="w-full bg-zinc-50/80 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Email Address <span className="text-primary">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="alex@company.com"
                    className="w-full bg-zinc-50/80 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>

                {/* Message */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Project Overview <span className="text-primary">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, message: e.target.value }))
                    }
                    placeholder="Share scope, tech stack, goals, or schedule..."
                    className="w-full bg-zinc-50/80 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none transition-all"
                  />
                </div>

                {/* Honeypot anti-bot field (hidden from real users) */}
                <input
                  type="text"
                  name="website_hp"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={formData.website_hp}
                  onChange={(e) => setFormData((p) => ({ ...p, website_hp: e.target.value }))}
                  className="hidden"
                />

                {status === "success" && (
                  <div className="flex flex-col gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-700 dark:text-emerald-300">
                    <div className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        {createdTicket
                          ? `Private Ticket #${createdTicket.ticketId} Created!`
                          : "Message received!"}
                      </span>
                    </div>
                    <p className="opacity-85">
                      Your ticket is locked to your browser session. Open your private ticket room below or send directly via WhatsApp.
                    </p>
                    {createdTicket && (
                      <>
                        <div className="rounded-lg border border-emerald-500/25 bg-black/10 dark:bg-black/30 px-3 py-2 font-mono text-[11px] space-y-0.5">
                          <div>
                            <span className="opacity-70">Login Email: </span>
                            <span className="font-semibold select-all">{createdTicket.email}</span>
                          </div>
                          <div>
                            <span className="opacity-70">Username: </span>
                            <span className="font-semibold select-all">{createdTicket.username}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={createdTicket.ticketUrl}
                            className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                          >
                            <span>Open Private Ticket #{createdTicket.ticketId}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </a>
                          <a
                            href={createdTicket.waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-emerald-600/40 bg-emerald-600/10 px-3.5 py-2 text-xs font-semibold hover:bg-emerald-600/20 transition"
                          >
                            <span>Open in WhatsApp</span>
                          </a>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {status === "error" && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-400">
                    {errorMsg || "Something went wrong creating your ticket. Please try again."}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full sm:w-fit h-11 px-8 rounded-xl font-semibold text-sm bg-primary hover:bg-primary/90 text-primary-foreground group transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer mt-1"
                >
                  <Send className="w-4 h-4" />
                  <span>{status === "loading" ? "Sending..." : "Send Message"}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Button>
              </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default ContactWithGlobe;
