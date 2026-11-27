"use client";

import React from "react";
import ActionBar from "@/components/action-bar";

export function ActionBarLab() {
  return (
    <div className="relative w-full py-8 px-4 flex flex-col items-center justify-center select-none">
      {/* Centered Preview Canvas */}
      <div className="w-full flex flex-col items-center justify-center py-10 px-6 rounded-xl border border-black/10 dark:border-white/10 bg-gradient-to-b from-neutral-900/5 to-neutral-900/10 dark:from-neutral-950/40 dark:to-neutral-950/80 backdrop-blur-sm">
        <div className="transform scale-110 sm:scale-125 transition-transform duration-200">
          <ActionBar />
        </div>
      </div>
    </div>
  );
}
