"use client";

import React, { useState } from "react";
import {
  ExperienceColorfulLab,
  type TimelinePattern,
} from "@/components/lab/ExperienceColorfulLab";
import { Icons } from "@/components/icons";

const PATTERNS: TimelinePattern[] = ["striped", "dither", "classic"];

export function ExperienceColorfulSection({ source }: { source?: string }) {
  const [pattern, setPattern] = useState<TimelinePattern>("striped");

  return (
    <>
      <div className="relative mb-2.5 rounded-2xl border border-[var(--border-main)] bg-[var(--bg-card)] shadow-sm p-4 sm:p-6 flex flex-col items-center justify-center min-h-64">
        <ExperienceColorfulLab key={pattern} pattern={pattern} />
      </div>

      <div className="relative mb-8 flex items-center justify-center min-h-6">
        <div className="flex items-center gap-1 font-geist">
          {PATTERNS.map((item) => {
            const isActive = pattern === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setPattern(item)}
                className={`cursor-pointer text-[11px] font-geist px-[0.45rem] py-[0.2rem] rounded-[4px] transition-colors hover:bg-[rgba(0,0,0,0.08)] dark:hover:bg-[rgba(255,255,255,0.1)] ${
                  isActive
                    ? "text-[var(--text-main)] bg-[rgba(0,0,0,0.08)] dark:bg-[rgba(255,255,255,0.1)]"
                    : "text-[var(--text-faint)] hover:text-[var(--text-main)]"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        {source && (
          <a
            href={source}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute right-0 inline-flex items-center gap-1.5 text-xs font-geist text-[var(--text-faint)] hover:text-[var(--text-main)] transition-colors"
          >
            <Icons.github className="size-3.5 shrink-0" />
            <span>source code</span>
          </a>
        )}
      </div>
    </>
  );
}
