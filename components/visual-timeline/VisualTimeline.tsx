"use client";

import React, { useState, useSyncExternalStore, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";

export type TimelinePattern = "striped" | "dither" | "classic";

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function BayerDitherBar({ color }: { color: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 48;
    const h = 6;
    canvas.width = w;
    canvas.height = h;

    const base = hexToRgb(color);
    const isDark = color.toLowerCase() === "#0f172a";
    const highlight = isDark
      ? mixRgb(base, [148, 163, 184], 0.55)
      : mixRgb(base, [255, 255, 255], 0.35);
    const midtone = isDark ? mixRgb(base, [100, 116, 139], 0.3) : base;
    const shadow = mixRgb(base, [20, 20, 20], 0.48);
    const deepShadow: [number, number, number] = [20, 20, 20];
    const palette = [highlight, midtone, shadow, deepShadow];

    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = x / (w - 1);
        const bayer = BAYER_4X4[y % 4][x % 4] / 16 - 0.5;
        const val = Math.max(0, Math.min(2.999, t * 2.6 + bayer * 0.95));
        const idx = Math.min(3, Math.floor(val));
        const [r, g, b] = palette[idx];
        const offset = (y * w + x) * 4;
        img.data[offset] = r;
        img.data[offset + 1] = g;
        img.data[offset + 2] = b;
        img.data[offset + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [color]);

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full block"
      style={{ imageRendering: "pixelated" }}
    />
  );
}

interface Experience {
  id: string;
  title: string;
  role: string;
  yearRange: string;
  color: string;
  left: string;
  width: string;
  labelLeft: string;
  labelColor: string;
  borderColor: string;
  bullets: string[];
  isCalloutUp?: boolean;
  calloutText?: string;
  isHatched?: boolean;
  isCalloutDown?: boolean;
  bottom?: string;
}

const experiences: Experience[] = [
  {
    id: "exp-1",
    title: "experience #1",
    role: "Hackathon & Design Member",
    yearRange: "2023",
    color: "#fbcfe8",
    left: "5%",
    width: "10.5%",
    labelLeft: "10%",
    labelColor: "#9f1239",
    borderColor: "#9f1239",
    bullets: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.",
      "Ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation.",
    ],
  },
  {
    id: "exp-2",
    title: "experience #2",
    role: "Tech Member",
    yearRange: "2023",
    color: "#a5d6e6",
    left: "15.5%",
    width: "17.5%",
    labelLeft: "23%",
    labelColor: "#1e40af",
    borderColor: "#1e40af",
    bullets: [
      "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.",
      "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia.",
    ],
  },
  {
    id: "exp-3",
    title: "experience #3",
    role: "Developer",
    yearRange: "2024",
    color: "#0f172a",
    left: "33%",
    bottom: "24px",
    width: "11%",
    labelLeft: "38%",
    labelColor: "#64748b",
    borderColor: "#64748b",
    isCalloutUp: true,
    calloutText: "experience #3",
    isHatched: true,
    bullets: [
      "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque.",
      "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit.",
    ],
  },
  {
    id: "exp-4",
    title: "experience #4",
    role: "President",
    yearRange: "2024 - present",
    color: "#fbbf24",
    left: "44%",
    width: "12%",
    labelLeft: "50%",
    labelColor: "#b45309",
    borderColor: "#b45309",
    bullets: [
      "At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium.",
      "Deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati.",
    ],
  },
  {
    id: "exp-5",
    title: "experience #5",
    role: "Frontend & AI Engineer",
    yearRange: "2025",
    color: "#bbf7d0",
    left: "58%",
    width: "16%",
    labelLeft: "65.5%",
    labelColor: "#15803d",
    borderColor: "#15803d",
    bullets: [
      "Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus.",
      "Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus.",
    ],
  },
  {
    id: "exp-6",
    title: "experience #6",
    role: "Fellow & Solo Builder",
    yearRange: "2025",
    color: "#dc2626",
    left: "74%",
    width: "6%",
    labelLeft: "77%",
    labelColor: "#94a3b8",
    borderColor: "#94a3b8",
    isCalloutDown: true,
    calloutText: "experience #6",
    isHatched: true,
    bullets: [
      "Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores.",
      "Perferendis doloribus asperiores repellat molestiae non recusandae.",
      "Molestias excepturi sint occaecati cupiditate non provident similique sunt in culpa.",
    ],
  },
  {
    id: "exp-7",
    title: "experience #7",
    role: "Full-Stack Developer",
    yearRange: "2026",
    color: "#fed7aa",
    left: "82%",
    width: "15%",
    labelLeft: "89.5%",
    labelColor: "#78350f",
    borderColor: "#78350f",
    bullets: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.",
      "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo.",
    ],
  },
];

const yearTicks = [
  { year: "2023", left: "12%" },
  { year: "2024", left: "39%" },
  { year: "2025", left: "66%" },
  { year: "2026", left: "89%" },
];

const ExperienceDetails = ({ exp }: { exp: Experience }) => (
  <>
    <h3 className="mb-1 text-sm font-bold leading-tight text-foreground">
      {exp.title ? `${exp.role} at ${exp.title}` : exp.role}
    </h3>
    <p className="mb-2 text-xs font-medium text-muted-foreground">{exp.yearRange}</p>
    <div className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
      What I Built
    </div>
    <ul className="space-y-1">
      {exp.bullets.map((bullet, idx) => (
        <li key={idx} className="flex items-start">
          <span className="mr-2 mt-1 text-[8px] text-muted-foreground">●</span>
          <span className="text-xs leading-relaxed text-muted-foreground">
            {bullet}
          </span>
        </li>
      ))}
    </ul>
  </>
);

const emptySubscribe = () => () => {};

interface ExperienceColorfulLabProps {
  className?: string;
  hideHeader?: boolean;
  pattern?: TimelinePattern;
}

export function ExperienceColorfulLab({
  className = "",
  hideHeader = true,
  pattern = "striped",
}: ExperienceColorfulLabProps = {}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const selectedExperience = experiences.find((exp) => exp.id === selectedId);

  const openMobileDetails = (id: string) => {
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches) {
      setSelectedId(id);
    }
  };

  return (
    <section className={`w-full select-none ${className || ""}`}>
      {/* Header */}
      {!hideHeader && (
        <div className="mb-4 sm:mb-6 flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-muted-foreground"
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <h2 className="font-geist font-bold tracking-[-0.025em] text-[16px] text-primary">
            Until Now
          </h2>
        </div>
      )}

      {/* Horizontally scrollable container for mobile */}
      <div className="relative w-full pb-4 sm:pb-6">
        {/* Layer 1: Scrollable timeline */}
        <div
          className="overflow-x-auto overscroll-x-contain touch-pan-x md:overflow-visible"
          role="region"
          aria-label="Career timeline. Swipe horizontally to explore."
          tabIndex={0}
        >
          {/* Scaled on phones, original dimensions from sm upward */}
          <div className="relative h-[200px] w-[600px] shrink-0 sm:h-[280px] sm:w-auto sm:min-w-[900px] md:min-w-0 md:w-full">
            <div className="absolute left-0 top-0 h-[280px] w-[900px] origin-top-left scale-[0.6667] sm:relative sm:h-[280px] sm:w-full sm:scale-100">
                {/* Central Track Area */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "left center" }}
                  className="absolute top-[135px] w-[95%] left-[2.5%] h-[2px] bg-border"
                />

                {/* Ticks and Years */}
                {yearTicks.map((tick, idx) => (
                  <React.Fragment key={tick.year}>
                    <motion.div
                      initial={{ opacity: 0, scaleY: 0 }}
                      animate={{ opacity: 1, scaleY: 1 }}
                      transition={{ duration: 0.25, delay: 0.35 + idx * 0.05 }}
                      className="absolute top-[118px] w-[1px] h-[34px] bg-muted-foreground z-0 pointer-events-none"
                      style={{ left: tick.left }}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: 0.38 + idx * 0.05 }}
                      className="absolute top-[154px] text-muted-foreground text-sm font-semibold -translate-x-1/2 pointer-events-none"
                      style={{ left: tick.left }}
                    >
                      {tick.year}
                    </motion.div>
                  </React.Fragment>
                ))}

                {/* Blocks */}
                {experiences.map((exp, idx) => {
                  const isBlackBar = exp.color.toLowerCase() === "#0f172a";
                  const stripedOther = isBlackBar
                    ? "#52525b"
                    : `color-mix(in srgb, ${exp.color} 42%, #09090b)`;

                  return (
                    <motion.div
                      key={exp.id}
                      initial={{ scaleX: 0, opacity: 0 }}
                      animate={{ scaleX: 1, opacity: 1 }}
                      transition={{
                        duration: 0.45,
                        delay: 0.55 + idx * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute cursor-pointer rounded-[4px] overflow-hidden shadow-sm transition-transform duration-150 z-10"
                      style={{
                        left: exp.left,
                        width: exp.width,
                        top: "129px",
                        height: "12px",
                        transformOrigin: "left center",
                        background:
                          pattern === "striped"
                            ? `repeating-linear-gradient(-45deg, ${exp.color}, ${exp.color} 4.5px, ${stripedOther} 4.5px, ${stripedOther} 9px)`
                            : pattern === "dither"
                              ? "#141414"
                              : exp.isHatched
                                ? `repeating-linear-gradient(-45deg, ${exp.color}, ${exp.color} 4px, transparent 4px, transparent 10px)`
                                : exp.color,
                      }}
                      onMouseEnter={() => setHoveredId(exp.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => openMobileDetails(exp.id)}
                    >
                      {pattern === "dither" && <BayerDitherBar color={exp.color} />}
                    </motion.div>
                  );
                })}

              {/* Map Marker Icon at the end */}
              <div
                className="absolute top-[97px] text-destructive drop-shadow-md z-10 pointer-events-none"
                style={{ left: "88%" }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-8 h-8"
                >
                  <path
                    fillRule="evenodd"
                    d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>

              {/* Labels Below Timeline */}
              {experiences.map((exp) => {
                if (exp.isCalloutUp || exp.isCalloutDown || !exp.title) return null;
                return (
                  <div
                    key={`label-${exp.id}`}
                    className="absolute top-[170px]"
                    style={{ left: exp.labelLeft, transform: "translateX(-45%)" }}
                  >
                    <span
                      className="pb-1 font-bold text-sm md:text-[10px] cursor-pointer whitespace-nowrap"
                      style={{
                        color: exp.labelColor,
                        borderBottom: `2px solid ${exp.borderColor}`,
                      }}
                      onMouseEnter={() => setHoveredId(exp.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => openMobileDetails(exp.id)}
                    >
                      {exp.title}
                    </span>
                  </div>
                );
              })}

              {/* Upward Callout */}
              {experiences
                .filter((e) => e.isCalloutUp)
                .map((exp) => (
                  <div
                    key={`callout-${exp.id}`}
                    className="absolute flex flex-col items-center"
                    style={{
                      left: exp.labelLeft,
                      top: `calc(67px + ${exp.bottom || "0px"})`,
                      transform: "translateX(-50%) translate(-3.5px,-26px)",
                    }}
                  >
                    <span
                      className="font-serif italic text-muted-foreground border-b border-dashed border-muted-foreground pb-0.5 mb-1 text-sm md:text-[13px] cursor-pointer"
                      onMouseEnter={() => setHoveredId(exp.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => openMobileDetails(exp.id)}
                    >
                      {exp.calloutText}
                    </span>
                    <div className="w-[1px] h-[30px] bg-[#94a3b8] relative pointer-events-none">
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-l-[3px] border-r-[3px] border-t-[4px] border-l-transparent border-r-transparent border-t-[#94a3b8]" />
                    </div>
                  </div>
                ))}

              {/* Downward Callout */}
              {experiences
                .filter((e) => e.isCalloutDown)
                .map((exp) => (
                  <div
                    key={`callout-${exp.id}`}
                    className="absolute top-[156px] flex flex-col items-center"
                    style={{ left: exp.labelLeft, transform: "translateX(-50%)" }}
                  >
                    <div className="w-[1.5px] h-[50px] bg-[#94a3b8] relative mb-1 pointer-events-none">
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-l-[4px] border-r-[4px] border-t-[5px] border-l-transparent border-r-transparent border-t-[#94a3b8]" />
                    </div>
                    <span
                      className="font-serif italic text-muted-foreground border-b border-dashed border-muted-foreground pb-0.5 text-sm md:text-[13px] cursor-pointer text-center whitespace-nowrap"
                      onMouseEnter={() => setHoveredId(exp.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => openMobileDetails(exp.id)}
                    >
                      {exp.calloutText}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        <p className="mt-2 text-[10px] text-muted-foreground sm:hidden">
          Swipe to explore the timeline →
        </p>

        {/* Layer 2: Hover card overlay */}
        <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-[345px] md:block md:w-full md:min-w-0">
          <div className="relative w-full h-full">
            {hoveredId &&
              (() => {
                const exp = experiences.find((e) => e.id === hoveredId);
                if (!exp) return null;
                return (
                  <div
                    className="absolute pointer-events-auto w-60 max-w-[85vw] bg-card rounded-xl shadow-lg border border-border p-3 z-[999] cursor-default animate-in fade-in zoom-in-95 duration-200"
                    style={{
                      left: `calc(${exp.left} + ${exp.width} / 2)`,
                      transform: "translateX(-50%)",
                      bottom: "240px",
                    }}
                    onMouseEnter={() => setHoveredId(exp.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <ExperienceDetails exp={exp} />
                  </div>
                );
              })()}
          </div>
        </div>
      </div>

      {mounted &&
        selectedExperience &&
        createPortal(
          <div
            className="fixed inset-0 z-[10000] flex items-center justify-center p-4 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedExperience.title} experience details`}
          >
            <button
              type="button"
              aria-label="Close experience details"
              className="absolute inset-0 bg-foreground/40 backdrop-blur-[2px]"
              onClick={() => setSelectedId(null)}
            />
            <div className="relative z-10 max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-2xl">
              <button
                type="button"
                aria-label="Close experience details"
                onClick={() => setSelectedId(null)}
                className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-base leading-none text-muted-foreground"
              >
                ×
              </button>
              <div className="pr-8">
                <ExperienceDetails exp={selectedExperience} />
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
