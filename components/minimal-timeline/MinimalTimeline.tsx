"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { useSound } from "@web-kits/audio/react";
import { hover, tap } from "@/audio/core";

interface Milestone {
  id: string;
  employer: string;
  yearNumber: string;
  beadYear: string;
  role: string;
  bullets: string[];
}

const MILESTONES: Milestone[] = [
  {
    id: "exp-1",
    employer: "experience #1",
    yearNumber: "2026",
    beadYear: "'26",
    role: "Staff Systems Architect",
    bullets: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.",
      "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo.",
      "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
    ],
  },
  {
    id: "exp-2",
    employer: "experience #2",
    yearNumber: "2024",
    beadYear: "'24",
    role: "Founding Engineer",
    bullets: [
      "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id.",
      "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.",
      "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit.",
    ],
  },
  {
    id: "exp-3",
    employer: "experience #3",
    yearNumber: "2022",
    beadYear: "'22",
    role: "Core Platform Engineer",
    bullets: [
      "At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum.",
      "Deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident.",
    ],
  },
  {
    id: "exp-4",
    employer: "experience #4",
    yearNumber: "2020",
    beadYear: "'20",
    role: "Interface & Interaction Designer",
    bullets: [
      "Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus id quod maxime.",
      "Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet.",
    ],
  },
  {
    id: "exp-5",
    employer: "experience #5",
    yearNumber: "2018",
    beadYear: "'18",
    role: "Creative Technologist",
    bullets: [
      "Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores alias consequatur.",
      "Perferendis doloribus asperiores repellat molestiae non recusandae.",
    ],
  },
];

export function ExperienceLab() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const playHover = useSound(hover);
  const playTap = useSound(tap);

  const activeMilestone = hoveredId
    ? MILESTONES.find((m) => m.id === hoveredId) ?? null
    : null;

  const activeIndex = hoveredId
    ? MILESTONES.findIndex((m) => m.id === hoveredId)
    : -1;

  const containerRef = useRef<HTMLDivElement>(null);
  const beadRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRef = useRef<HTMLDivElement>(null);

  const [coords, setCoords] = useState<{ cardLeft: number; arrowLeft: number }>({
    cardLeft: 0,
    arrowLeft: 50,
  });

  const updatePosition = useCallback(() => {
    if (activeIndex === -1) return;
    const container = containerRef.current;
    const bead = beadRefs.current[activeIndex];
    if (!container || !bead) return;

    const contRect = container.getBoundingClientRect();
    const beadRect = bead.getBoundingClientRect();

    const beadCenter = beadRect.left + beadRect.width / 2 - contRect.left;
    const cardW = cardRef.current?.offsetWidth || 340;
    const contW = contRect.width;

    const idealLeft = beadCenter - cardW / 2;
    const clampedLeft = Math.max(0, Math.min(contW - cardW, idealLeft));
    const arrowPos = beadCenter - clampedLeft;

    setCoords({
      cardLeft: clampedLeft,
      arrowLeft: arrowPos,
    });
  }, [activeIndex]);

  useEffect(() => {
    updatePosition();
    const rafId = requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updatePosition);
    };
  }, [updatePosition]);

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-[340px] my-4 select-none"
      onMouseLeave={() => setHoveredId(null)}
    >
      {/* Horizontal Line and Beads Container */}
      <div className="relative w-full py-8">
        {/* Continuous Horizontal Reference Line */}
        <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-neutral-900/80 dark:bg-neutral-300/80 -translate-y-1/2 z-0" />

        {/* Beads Row */}
        <div className="relative z-10 flex items-center justify-between gap-1 sm:gap-2 px-1">
          {MILESTONES.map((item, idx) => {
            const isHovered = item.id === hoveredId;

            return (
              <div
                key={item.id}
                ref={(el) => {
                  beadRefs.current[idx] = el;
                }}
                className="relative flex flex-col items-center"
              >
                <motion.button
                  type="button"
                  layout={!shouldReduceMotion}
                  transition={{
                    layout: {
                      type: "spring",
                      stiffness: 450,
                      damping: 35,
                    },
                  }}
                  onMouseEnter={() => {
                    setHoveredId(item.id);
                    playHover();
                  }}
                  onPointerDown={() => playTap()}
                  onFocus={() => {
                    setHoveredId(item.id);
                    playHover();
                  }}
                  onBlur={() => setHoveredId(null)}
                  aria-label={`${item.employer} (${item.yearNumber})`}
                  className={`relative flex items-center justify-center h-7 sm:h-8 px-3 sm:px-3.5 rounded-full border transition-colors duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:focus-visible:ring-neutral-600 ${
                    isHovered
                      ? "bg-black text-white border-black dark:bg-white dark:text-black dark:border-white z-20 shadow-xs"
                      : "bg-white text-black border-black/80 dark:bg-neutral-950 dark:text-white dark:border-neutral-300/80 hover:border-black dark:hover:border-white z-10"
                  }`}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={isHovered ? "full" : "abbr"}
                      initial={
                        shouldReduceMotion
                          ? undefined
                          : { opacity: 0, scale: 0.95 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      exit={
                        shouldReduceMotion
                          ? undefined
                          : { opacity: 0, scale: 0.95 }
                      }
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="font-playfair-sc text-[12.5px] sm:text-[13px] font-bold tracking-tight whitespace-nowrap inline-block"
                    >
                      {isHovered ? item.yearNumber : item.beadYear}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic Tooltip Card Container - fixed below beads so line never shifts */}
      <div
        className={`absolute left-0 top-[96px] w-full z-30 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          activeMilestone
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        <div
          ref={cardRef}
          style={{
            transform: `translateX(${coords.cardLeft}px)`,
          }}
          className="relative w-full max-w-[340px] rounded-xl border border-black/15 dark:border-neutral-700 bg-white dark:bg-neutral-900 shadow-xl p-4 transition-transform duration-150 ease-out"
        >
          {/* Arrow pointing up towards the bead center */}
          <div
            style={{ left: `${coords.arrowLeft}px` }}
            className="absolute -top-1.5 -translate-x-1/2 w-3 h-3 bg-white dark:bg-neutral-900 border-t border-l border-black/15 dark:border-neutral-700 rotate-45"
          />

          {activeMilestone && (
            <div className="relative z-10 space-y-2">
              <div className="flex items-baseline justify-between gap-2 border-b border-black/10 dark:border-neutral-800 pb-2">
                <span className="font-playfair-sc font-bold text-sm tracking-tight text-neutral-900 dark:text-neutral-100">
                  {activeMilestone.employer}
                </span>
                <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                  {activeMilestone.yearNumber}
                </span>
              </div>
              <div className="font-sans text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                {activeMilestone.role}
              </div>
              <ul className="space-y-1.5 pt-1">
                {activeMilestone.bullets.map((bullet, i) => (
                  <li
                    key={i}
                    className="font-sans text-[12.5px] leading-relaxed text-neutral-600 dark:text-neutral-400 list-disc list-inside"
                  >
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
