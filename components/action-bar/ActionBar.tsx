"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";
import { useRouteNavigationStatus } from "@/hooks/use-route-navigation-status";
import { DotmSquare20 } from "@/components/ui/dotm-square-20";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Kbd } from "@/components/ui/kbd";

interface ActionBarProps {
  onOpenChat?: () => void;
  isChatOpen?: boolean;
}

const NUM_BARS = 8;
// CAVA Stereo channel distribution for 8 bars:
// Left channel (bins 0-3: sub-bass -> mid) & Right channel (bins 4-7: mid -> treble)
const STEREO_MAP = [0, 1, 2, 3, 3, 2, 1, 0];
const FREQ_GAINS = [1.1, 1.0, 1.25, 1.5, 1.5, 1.25, 1.0, 1.1];
const GRAVITY_DECAY = 0.045; // Smooth physical gravity drop per frame

// Module-level guard for manual playback control
let userManuallyControlled = false;

export default function ActionBar({ onOpenChat = () => { }, isChatOpen }: ActionBarProps) {
  const { isNavigating } = useRouteNavigationStatus();
  const [time, setTime] = useState<string>("");
  const [isLofiPlaying, setIsLofiPlaying] = useState<boolean>(false);
  const [isAudioActive, setIsAudioActive] = useState<boolean>(false);
  const [barScales, setBarScales] = useState<number[]>(() => Array(NUM_BARS).fill(0.1));

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const pulseEnergyRef = useRef<number>(0);
  const prevScalesRef = useRef<number[]>(Array(NUM_BARS).fill(0.1));

  // Real-time clock formatted as "hh:mm A" (e.g. 02:15 PM)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const ampm = hours >= 12 ? "PM" : "AM";
      const formattedHours = String(hours % 12 || 12).padStart(2, "0");
      const formattedMinutes = String(minutes).padStart(2, "0");
      setTime(`${formattedHours}:${formattedMinutes} ${ampm}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Initialize Web Audio Context & Analyser matching CAVA pulse backend
  const initWebAudio = useCallback(() => {
    if (audioCtxRef.current || !audioRef.current) return;

    type BrowserAudioContextConstructor = new (
      contextOptions?: AudioContextOptions
    ) => AudioContext;
    type WindowWithWebAudio = Window & {
      webkitAudioContext?: BrowserAudioContextConstructor;
    };
    const AudioCtx =
      window.AudioContext || (window as WindowWithWebAudio).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64; // 32 frequency bins
    analyser.smoothingTimeConstant = 0.4; // Responsive FFT with balanced frame smoothing
    analyser.minDecibels = -75; // CAVA noise cutoff
    analyser.maxDecibels = -15; // Peak ceiling

    try {
      const source = ctx.createMediaElementSource(audioRef.current);
      source.connect(analyser);
      analyser.connect(ctx.destination);
    } catch {
      // already connected
    }

    audioCtxRef.current = ctx;
    analyserRef.current = analyser;
  }, []);

  // Handle trigger sound impulse (e.g. keypress Q, W, E, R)
  const triggerPulse = useCallback((energy = 1.0) => {
    setIsAudioActive(true);
    pulseEnergyRef.current = Math.max(pulseEnergyRef.current, energy);
  }, []);

  const toggleLofi = useCallback(() => {
    userManuallyControlled = true;
    let audio = audioRef.current;
    if (!audio && typeof window !== "undefined") {
      audio = new Audio(encodeURI("/nico's nextbots ost - safe room.mp3"));
      audio.loop = true;
      audio.preload = "auto";
      audioRef.current = audio;
    }
    // Determine target state based on actual audio playback state
    const isCurrentlyPlaying = audio ? !audio.paused : isLofiPlaying;
    const nextState = !isCurrentlyPlaying;
    setIsLofiPlaying(nextState);

    // Dispatch event to sync with Oneko cat
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("coffee-mode:change", { detail: { active: nextState } })
      );
    }

    initWebAudio();
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => { });
    }

    if (audio) {
      if (nextState) {
        audio.play().catch(() => { });
      } else {
        audio.pause();
      }
    }
  }, [initWebAudio, isLofiPlaying]);

  // Manage Audio element initialization and preload (no autostart)
  useEffect(() => {
    let audio = audioRef.current;
    if (!audio && typeof window !== "undefined") {
      audio = new Audio(encodeURI("/nico's nextbots ost - safe room.mp3"));
      audio.loop = true;
      audio.preload = "auto";
      audioRef.current = audio;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Listen to keypresses and custom audio events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable
      )
        return;
      const key = e.key.toUpperCase();
      if (key === "P" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        toggleLofi();
        return;
      }
      if (["Q", "W", "E", "R"].includes(key)) {
        triggerPulse(1.0);
      }
    };

    const handleAudioEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ key?: string; duration?: number }>;
      const key = customEvent.detail?.key;
      const energyMap: Record<string, number> = { Q: 0.85, W: 0.95, E: 1.05, R: 1.15 };
      triggerPulse(key ? energyMap[key] || 1.0 : 1.0);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("audio:play", handleAudioEvent);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("audio:play", handleAudioEvent);
    };
  }, [triggerPulse, toggleLofi]);

  // CAVA 8-Bar Gravity & Stereo Spectrum Animation Loop
  useEffect(() => {
    if (!isLofiPlaying && !isAudioActive) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    const dataArray = new Uint8Array(32);

    const render = () => {
      const isLofi = isLofiPlaying && audioRef.current && !audioRef.current.paused;
      const hasPulse = pulseEnergyRef.current > 0.03;

      if (!isLofi && !hasPulse) {
        setIsAudioActive(false);
        prevScalesRef.current = Array(NUM_BARS).fill(0.1);
        setBarScales(Array(NUM_BARS).fill(0.1));
        return;
      }

      // Step 1: Extract 4 core frequency bands [Bass, Low-Mid, High-Mid, Treble]
      const bands = new Float32Array(4);

      if (analyserRef.current && isLofi) {
        analyserRef.current.getByteFrequencyData(dataArray);

        bands[0] = ((dataArray[0] + dataArray[1] + dataArray[2]) / 3 / 255.0); // Bass
        bands[1] = ((dataArray[3] + dataArray[4] + dataArray[5] + dataArray[6]) / 4 / 255.0); // Low-Mid
        bands[2] = ((dataArray[7] + dataArray[8] + dataArray[9] + dataArray[10]) / 4 / 255.0); // High-Mid
        bands[3] = ((dataArray[11] + dataArray[12] + dataArray[13] + dataArray[14]) / 4 / 255.0); // Treble
      }

      if (hasPulse) {
        const p = pulseEnergyRef.current;
        bands[0] = Math.max(bands[0], p * 0.95);
        bands[1] = Math.max(bands[1], p * 0.8);
        bands[2] = Math.max(bands[2], p * 0.65);
        bands[3] = Math.max(bands[3], p * 0.45);
        pulseEnergyRef.current *= 0.86;
      }

      // Step 2: Symmetrical CAVA Stereo Distribution & Physical Gravity Decay
      const nextScales = new Array(NUM_BARS);

      for (let i = 0; i < NUM_BARS; i++) {
        const bandIndex = STEREO_MAP[i];
        let target = bands[bandIndex] * FREQ_GAINS[i];
        target = Math.min(1.0, Math.max(0.1, target));

        const prev = prevScalesRef.current[i] || 0.1;
        let current: number;
        if (target >= prev) {
          current = target;
        } else {
          current = Math.max(0.1, prev - GRAVITY_DECAY);
        }

        prevScalesRef.current[i] = current;
        nextScales[i] = current;
      }

      setBarScales(nextScales);
      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isLofiPlaying, isAudioActive, initWebAudio]);

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-[#2f3148] bg-[#202132]/95 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[#d5d0eb] shadow-[0_6px_20px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all select-none font-jetbrains text-[10px] sm:text-[11px] leading-none"
      )}
    >
      {isNavigating && (
        <span
          className="flex size-5 shrink-0 items-center justify-center text-[#f3a6b2]"
          role="status"
          aria-live="polite"
        >
          <DotmSquare20
            size={20}
            boxSize={12}
            dotSize={2.5}
            color="#f3a6b2"
            speed={1.45}
            ariaLabel="Loading page"
          />
        </span>
      )}

      {/* 1. CAVA VISUALIZER (Exact 8 vertical bars with rounded caps matching Waybar Cava) */}
      {(isLofiPlaying || isAudioActive) && (
        <div
          className="flex items-end gap-[1.5px] h-[10px] sm:h-[11px] mr-1.5 px-0.5"
          title="Cava Active"
        >
          {barScales.map((scale, idx) => (
            <div
              key={idx}
              className="w-[2px] sm:w-[2.5px] h-full bg-[#f3a6b2] rounded-t-[1px] origin-bottom transition-transform duration-75 ease-out"
              style={{
                transform: `scaleY(${scale})`,
              }}
            />
          ))}
        </div>
      )}

      {/* 2. CUP SVG ICON (Wrapped in Base UI Tooltip with side="top" upside-down orientation) */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={toggleLofi}
            aria-label={isLofiPlaying ? "Pause audio" : "Play audio"}
            className={cn(
              "relative flex items-center justify-center p-0.5 transition-all cursor-pointer active:scale-90 leading-none outline-none",
              isLofiPlaying ? "text-[#f3a6b2]" : "text-[#d5d0eb] hover:text-white"
            )}
          >
            {isLofiPlaying ? (
              /* Filled Coffee Cup matching exact same viewBox 1200x1200 coordinate space */
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 1200 1200"
                className="h-3 w-3 fill-current transition-colors"
              >
                <g transform="scale(1, -1) translate(0, -1000)">
                  {/* Solid filled body + handle */}
                  <path
                    fill="currentColor"
                    d="M173 706Q173 730 190 747Q207 764 231 764H808H923Q1018 764 1086 696Q1154 628 1154 533Q1154 438 1086 370Q1018 302 923 302H865Q864 230 814 180Q764 130 692 129H346Q274 130 224 180Q174 230 173 302ZM865 417H923Q970 417 1004 451Q1038 485 1038 533Q1038 580 1004 614Q970 648 923 648H865ZM58 71H981Q1006 70 1022 54Q1038 38 1038 14Q1038 -10 1022 -27Q1006 -44 981 -44H58Q34 -44 17 -27Q0 -10 0 14Q0 38 17 54Q34 70 58 71Z"
                  />
                </g>
              </svg>
            ) : (
              /* Empty / Outline Coffee Cup */
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 1200 1200"
                className="h-3 w-3 fill-current transition-colors"
              >
                <g transform="scale(1, -1) translate(0, -1000)">
                  <path
                    fill="currentColor"
                    d="M173 302Q174 230 224 180Q274 130 346 129H692Q764 130 814 180Q864 230 865 302H923Q1018 302 1086 370Q1154 438 1154 533Q1154 628 1086 696Q1018 764 923 764H231Q207 764 190 747Q173 730 173 706V302ZM288 648H808V302Q808 254 774 220Q740 186 692 186H346Q298 186 264 220Q230 254 230 302V648ZM865 417V648H923Q970 648 1004 614Q1038 580 1038 533Q1038 485 1004 451Q970 417 923 417H865ZM58 71H981Q1006 70 1022 54Q1038 38 1038 14Q1038 -10 1022 -27Q1006 -44 981 -44H58Q34 -44 17 -27Q0 -10 0 14Q0 38 17 54Q34 70 58 71Z"
                  />
                </g>
              </svg>
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={8}>
          <span>{isLofiPlaying ? "Pause audio" : "Play audio"}</span>
          <Kbd>P</Kbd>
        </TooltipContent>
      </Tooltip>

      {/* CURRENT TIME (JetBrains Mono) */}
      <span
        className="font-jetbrains text-[9.5px] sm:text-[10px] font-medium tracking-wide text-[#d5d0eb] whitespace-nowrap pl-0.5"
        suppressHydrationWarning
      >
        {time || "--:-- --"}
      </span>
    </div>
  );
}
