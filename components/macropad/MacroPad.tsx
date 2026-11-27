"use client";
/* eslint-disable react/no-unescaped-entities */

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Kbd } from "@/components/ui/kbd";
import {
    FolderGit2,
    Mail,
    ArrowRight,
    Cpu,    
    Globe,
    Layers,
    FileText,
    Code2,
    Volume2,
    VolumeX,
    Server,
} from "lucide-react";
import Link from "next/link";

type TabType = "bio" | "stack" | "projects" | "contact";

interface KeyPadButton {
    key: string;
    label: string;
    type: TabType;
}

const TABS: KeyPadButton[] = [
    { key: "Q", label: "Me", type: "bio" },
    { key: "W", label: "Stack", type: "stack" },
    { key: "E", label: "Work", type: "projects" },
    { key: "R", label: "Hi", type: "contact" },
];

const playGuitarNote = (key: string) => {
    if (typeof window === "undefined") return;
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

    // Voicing: Cm (Rooted at 8th fret)
    const frequencies: Record<string, number> = {
        Q: 130.81, // C3 (Root - Bass)
        W: 196.0, // G3 (Fifth)
        E: 261.63, // C4 (Octave)
        R: 311.13, // Eb4 (Minor Third)
    };

    const freq = frequencies[key];
    if (!freq) return;

    window.dispatchEvent(
        new CustomEvent("audio:play", { detail: { key, duration: 1200 } })
    );

    // Primary String Oscillator
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    // Tone Shaping: The "Body" of the guitar
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1500, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 1.2);

    // Envelope: The "Pluck"
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.005); // Sharp attack
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2); // Natural ring-out

    // Compression/Sustain effect
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-24, ctx.currentTime);
    compressor.knee.setValueAtTime(30, ctx.currentTime);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(compressor);
    compressor.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 1.2);

    // The "Fret Noise" - a tiny burst of high-passed noise
    const pluckNoise = ctx.createBufferSource();
    const bufSize = ctx.sampleRate * 0.02;
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

    pluckNoise.buffer = buf;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "highpass";
    noiseFilter.frequency.value = 3000;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.05, ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02);

    pluckNoise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    pluckNoise.start();
};

export default function AboutMeKeyboard() {
    const [activeTab, setActiveTab] = useState<TabType>("bio");
    const [pressedKey, setPressedKey] = useState<string | null>(null);
    const [isSoundEnabled, setIsSoundEnabled] = useState(true);
    const paperRef = useRef<HTMLDivElement>(null);
    const [lineCount, setLineCount] = useState<number>(44);

    useEffect(() => {
        const updateLineCount = () => {
            if (!paperRef.current) return;
            const height = paperRef.current.offsetHeight;
            // Line height is 19px. Calculate how many lines fill the full container down to bottom tip
            const lines = Math.max(30, Math.ceil(height / 19));
            setLineCount(lines);
        };

        updateLineCount();
        const timeout = setTimeout(updateLineCount, 50);
        const observer = new ResizeObserver(updateLineCount);
        if (paperRef.current) observer.observe(paperRef.current);

        return () => {
            clearTimeout(timeout);
            observer.disconnect();
        };
    }, [activeTab]);

    const handlePress = useCallback((tab: TabType, key: string) => {
        setActiveTab(tab);
        setPressedKey(key);
        if (isSoundEnabled) playGuitarNote(key);
        setTimeout(() => setPressedKey(null), 150);
    }, [isSoundEnabled]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (
                e.target instanceof HTMLInputElement ||
                e.target instanceof HTMLTextAreaElement
            )
                return;
            const key = e.key.toUpperCase();
            const targetTab = TABS.find((t) => t.key === key);
            if (targetTab) handlePress(targetTab.type, targetTab.key);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [handlePress]);

    useEffect(() => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href =
            "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css";
        document.head.appendChild(link);
        return () => {
            link.remove();
        };
    }, []);

    return (
        <div className="w-full text-foreground p-6 md:p-8 font-inter selection:bg-primary/20 selection:text-primary-foreground">
            <div className="max-w-6xl mx-auto">
                <span className="flex flex-wrap items-center justify-center gap-2 pt-1 text-center text-[10px] text-muted-foreground md:text-sm pb-6">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        fill="currentColor"
                        viewBox="0 0 256 256"
                        className="shrink-0"
                        aria-hidden="true"
                    >
                        <rect width="256" height="256" fill="none"></rect>
                        <path
                            d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z"
                            opacity="0.2"
                        ></path>
                        <path d="M144,176a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176Zm88-48A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128ZM124,96a12,12,0,1,0-12-12A12,12,0,0,0,124,96Z"></path>
                    </svg>

                <span className="text-muted-foreground text-[12px] md:text-[12px]">
                        You can toggle by keys by pressing on
                    </span>

                    <kbd className="inline-flex items-center rounded border border-border bg-muted px-2 py-0.5 font-mono text-xs font-medium text-muted-foreground">
                        keys
                    </kbd>
                </span>
                <div className="flex flex-col gap-8">
                    {/* --- TOP ROW: The Keyboard Buttons --- */}
                    <div className="relative z-20 pointer-events-auto">
                        <div className="p-2 rounded-[24px] relative pointer-events-auto">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative z-10 w-full">
                                {TABS.map((tab) => {
                                    const isActive = activeTab === tab.type;
                                    const isPressed = pressedKey === tab.key;
                                    const isDown = isActive || isPressed;

                                    return (
                                        <button
                                            key={tab.key}
                                            onClick={() => handlePress(tab.type, tab.key)}
                                            className="group relative outline-none focus:outline-none w-full h-16 pointer-events-auto cursor-pointer md:h-20"
                                            style={{ perspective: "800px" }}
                                        >
                                            {/* 1. The Switch Housing (The 'Hole' in the plate) */}
                                            <div className="absolute inset-x-1 bottom-2 top-3 bg-[#e4dfd7] dark:bg-[#1a1b1c] border border-[#d6d0c7] dark:border-[#383a3d] rounded-[14px] shadow-[inset_0_2px_8px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_2px_8px_rgba(0,0,0,0.7)]" />

                                            {/* 2. The Keycap Itself */}
                                            <div
                                                className={`relative w-full h-full transition-transform duration-75 ${isDown
                                                    ? "translate-y-[12px]"
                                                    : "translate-y-0 hover:translate-y-[2px]"
                                                    }`}
                                                style={{
                                                    transitionTimingFunction:
                                                        "cubic-bezier(0.25, 1, 0.5, 1)",
                                                }}
                                            >
                                                {/* Keycap Skirt (The sides) */}
                                                <div
                                                    className={`absolute inset-x-0 bottom-[14px] top-0 bg-[#ebe6df] dark:bg-[#25272a] rounded-[12px] border border-[#d6d0c7] dark:border-[#383a3d]/60 shadow-[0_10px_20px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-[0_10px_20px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.05)] ${isDown ? "shadow-none" : ""
                                                        }`}
                                                />

                                                {/* Keycap Face (The Top) */}
                                                <div
                                                    className={`absolute inset-x-[1px] top-0 bottom-[18px] rounded-[10px] flex items-center justify-center overflow-hidden transition-colors duration-200 ${isDown ? "bg-[#d8d3cb] dark:bg-[#232528]" : "bg-[#f5f1eb] dark:bg-[#2c2e30]"
                                                        }`}
                                                >
                                                    {/* Concave Dish */}
                                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.08),transparent_70%)]" />
                                                    {/* Texture Grain */}
                                                    <div className="absolute inset-0 opacity-[0.03] bg-noise" />
                                                    {/* Highlight Rim */}
                                                    <div
                                                        className={`absolute inset-0 rounded-[10px] border border-black/5 dark:border-white/5 transition-opacity ${isDown ? "opacity-20" : "opacity-100"}`}
                                                    />
                                                    {/* LED Underglow */}
                                                    {isActive && (
                                                        <div className="absolute inset-0 bg-black/5 dark:bg-white/5 mix-blend-overlay" />
                                                    )}
                                                    {/* Legend */}
                                                    <span
                                                        className={`relative z-10 font-mono text-[20px] font-bold transition-all duration-100 ${isDown
                                                            ? "text-[#5c5549] dark:text-[#d1cbc4] scale-95 opacity-90"
                                                            : "text-[#8a8275] dark:text-[#8a8a8a] group-hover:text-[#262420] dark:group-hover:text-white"
                                                            }`}
                                                    >
                                                        {tab.key}
                                                    </span>
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="min-h-96 flex justify-center">
                        <div className="dark macropad-window w-full max-w-5xl rounded-[18px] border border-border bg-[#2c2e30] text-foreground shadow-[0_20px_70px_-35px_hsl(var(--foreground)/0.25)] relative overflow-hidden flex flex-col" style={{ colorScheme: "dark" }}>
                            {/* Window Controls */}
                            <div className="flex items-center justify-between rounded-t-[14px] border-b border-border bg-muted px-3 py-2 md:px-5">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                                    <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
                                    <div className="w-3 h-3 rounded-full bg-[#28c840]" />
                                </div>
                                <div className="text-center font-mono text-[8px] tracking-wider text-muted-foreground sm:text-[10px] sm:tracking-widest">
                                    profile.md
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <span className="flex items-center justify-center size-3 text-[11px] font-sans leading-none select-none text-muted-foreground">⌘</span>
                                    <button
                                        type="button"
                                        onClick={() => setIsSoundEnabled((enabled) => !enabled)}
                                        className="inline-flex size-3 items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none"
                                        aria-label={isSoundEnabled ? "Disable macropad sound" : "Enable macropad sound"}
                                        aria-pressed={!isSoundEnabled}
                                        title={isSoundEnabled ? "Disable macropad sound" : "Enable macropad sound"}
                                    >
                                        {isSoundEnabled ? (
                                            <Volume2 className="size-2.5" aria-hidden="true" />
                                        ) : (
                                            <VolumeX className="size-2.5" aria-hidden="true" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 bg-background relative overflow-visible min-h-80">
                                {/* Notebook horizontal lines */}
                                <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
                                    {Array.from({ length: lineCount }).map((_, i) => (
                                        <div
                                            key={i}
                                            className="absolute right-0 h-px bg-gray-400"
                                            style={{
                                                top: `${(i + 1) * 19}px`,
                                                left: "18px",
                                                opacity: 0.07,
                                            }}
                                        />
                                    ))}
                                </div>

                                {/* Editor */}
                                <div className="notepad-editor relative z-10 grid grid-cols-[20px_minmax(0,1fr)] bg-transparent min-h-full">
                                    {/* Line-number gutter */}
                                    <div className="relative bg-background self-stretch">
                                        {/* vertical line reaching 100% full height to the tip bottom of container */}
                                        <div className="absolute right-0 top-0 bottom-0 w-px bg-border" />

                                        {/* line numbers */}
                                        {Array.from({ length: lineCount }).map((_, i) => (
                                            <span
                                                key={i}
                                                className="absolute right-1 font-mono text-[8px] text-muted-foreground"
                                                style={{
                                                    top: `${(i + 1) * 19 - 8}px`,
                                                }}
                                            >
                                                {i + 1}
                                            </span>
                                        ))}
                                    </div>

                                    {/* Page content */}
                                    <div ref={paperRef} className="notepad-paper p-4 leading-[1.5] md:p-8">
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={activeTab}
                                                initial={{ opacity: 0, y: 5, filter: "blur(4px)" }}
                                                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                                exit={{ opacity: 0, y: -5, filter: "blur(2px)" }}
                                                transition={{ duration: 0.25, ease: "easeOut" }}
                                            >
                                                {activeTab === "bio" && <BioContent />}
                                                {activeTab === "stack" && <StackContent />}
                                                {activeTab === "projects" && <ProjectsContent />}
                                                {activeTab === "contact" && <ContactContent />}
                                            </motion.div>
                                        </AnimatePresence>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
            .macropad-window {
                --background: 180 6% 17% !important;
                --foreground: 30 3% 76% !important;
                --card: 180 8% 22% !important;
                --card-foreground: 30 3% 76% !important;
                --card-muted: 180 8% 26% !important;
                --card-subtle: 180 8% 30% !important;
                --card-strong: 180 8% 34% !important;
                --primary: 30 3% 76% !important;
                --primary-foreground: 180 6% 17% !important;
                --secondary: 180 8% 22% !important;
                --secondary-foreground: 30 3% 76% !important;
                --muted: 180 8% 20% !important;
                --muted-foreground: 30 3% 55% !important;
                --accent: 180 8% 20% !important;
                --accent-foreground: 30 3% 76% !important;
                --border: 180 8% 30% !important;
                --input: 180 8% 25% !important;
                --ring: 30 3% 76% !important;
                --color-background: hsl(180 6% 17%) !important;
                --color-foreground: hsl(30 3% 76%) !important;
                --color-card: hsl(180 8% 22%) !important;
                --color-card-foreground: hsl(30 3% 76%) !important;
                --color-muted: hsl(180 8% 20%) !important;
                --color-muted-foreground: hsl(30 3% 55%) !important;
                --color-border: hsl(180 8% 30%) !important;
                --color-secondary: hsl(180 8% 22%) !important;
                --color-secondary-foreground: hsl(30 3% 76%) !important;
                background-color: #2c2e30 !important;
                color: hsl(30 3% 76%) !important;
            }

            .macropad-window .bg-background {
                background-color: #232528 !important;
            }

            .macropad-window .bg-muted {
                background-color: #1e2022 !important;
            }

            .macropad-window .border-border {
                border-color: rgba(255, 255, 255, 0.1) !important;
            }

            .macropad-window .text-foreground {
                color: hsl(30 3% 76%) !important;
            }

            .macropad-window .text-muted-foreground {
                color: hsl(30 3% 55%) !important;
            }

            .notepad-editor {
                position: relative;
            }

            .notepad-card { 
                background: rgb(26 27 28 / 0.84) !important; 
                border: 1px solid rgba(255, 255, 255, 0.1) !important; 
                border-radius: 12px; 
                padding: 16px; 
            }
            .notepad-card:hover { 
                border-color: rgba(255, 255, 255, 0.22) !important; 
            }
            .notepad-paper .bg-secondary { background-color: rgb(26 27 28 / 0.68) !important; }
            .notepad-map-surface { background: #1a1b1c !important; }
            .notepad-paper h1, .notepad-paper h2, .notepad-paper h3 { line-height: 1.1; }
            .custom-scrollbar::-webkit-scrollbar { width: 4px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background-color: rgba(127,127,127,0.35); border-radius: 10px; }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: rgba(127,127,127,0.6); }
            .map-no-lines {
                position: relative;
                isolation: isolate;
            }

            .map-no-lines::before {
                content: "";
                position: absolute;
                inset: 0;
                background: #1a1b1c;
                z-index: 51;
                pointer-events: none;
            }

            .map-no-lines > * {
                position: relative;
                z-index: 52;
            }
        `}</style>
        </div>
    );
}

const BioContent = () => (
    <div className="space-y-8 max-w-2xl">
        <div className="relative pl-5 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[2px] before:bg-gradient-to-b before:from-foreground before:to-transparent">
            <h2 className="text-[18px] md:text-[18px] font-bold text-foreground mb-4 leading-tight tracking-tight font-manrope">
                "20y/o Builder. Product & Engineering."
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed font-light">
                I build across AI, full-stack, and onchain systems{" "}
                <span className="bg-[#2e2378] text-gray-200 px-1 rounded">
                    Archyve reached 6,000+ users
                </span>
                , MeTTaPay earned an{" "}
                <span className="bg-[#2e2378] text-gray-200 px-1 rounded">
                    ETHGlobal Showcase
                </span>{" "}
                spot, and recently worked as an Intern shipping workflow infrastructure at Autonmis.
            </p>
        </div>

        <div className="grid grid-cols-2 gap-2 md:gap-3">
            <StatCard
                label="Role"
                value="Indie Hacker"
                sub="Fellow, Engineering Student, Learner"
            />
            <StatCard
                label="Work"
                value="Just building"
                sub="okl.ink & archyve v2"
            />
            <StatCard label="Location" value="Chiplun, India" sub="Live" />
            <StatCard label="Wins" value="5+" sub="Hackathons & Competitions" />
        </div>

        <div className="relative mx-auto w-[88%] sm:w-[68%] bg-black/40 h-82 flex flex-col">
            <div className="flex items-center justify-between px-4 pt-4 pb-2">
                <div>
                    <div className="font-mono text-[13px] uppercase text-muted-foreground">
                        Currently based in
                    </div>
                    <span className="text-xs sm:text-xs font-inter px-0 pb-2 italic text-gray-400">
                        {" "}
                        Drag around to explore the map
                    </span>
                </div>
            </div>
            <ChiplunMap />
        </div>
    </div>
);

const ChiplunMap = () => {
    const mapRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const cssId = "leaflet-css";
        if (!document.getElementById(cssId)) {
            const link = document.createElement("link");
            link.id = cssId;
            link.rel = "stylesheet";
            link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
            document.head.appendChild(link);
        }

        const loadMap = () => {
            if (
                !mapRef.current ||
                (window as Window & { L?: LeafletLike }).L === undefined
            )
                return;
            const L = (window as unknown as Window & { L: LeafletLike }).L;
            const map = L.map(mapRef.current, {
                zoomControl: false,
                attributionControl: false,
            }).setView([17.53, 73.51], 12);
            L.tileLayer(
                "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png?key=cb1_2e8p_1_5028dffd183e903c01dbe812",
                {
                    subdomains: "abcd",
                    maxZoom: 19,
                },
            ).addTo(map);
            return () => map.remove();
        };

        const existing = document.getElementById(
            "leaflet-js",
        ) as HTMLScriptElement | null;
        if ((window as unknown as Window & { L?: LeafletLike }).L) return loadMap();
        const script = existing ?? document.createElement("script");
        script.id = "leaflet-js";
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.onload = loadMap;
        if (!existing) document.body.appendChild(script);
        return () => {
            script.onload = null;
        };
    }, []);

    return (
        <div className="map-no-lines notepad-map-surface w-full px-5 pb-5 pt-2">
            <div
                ref={mapRef}
                className="h-52 w-full overflow-hidden bg-[#1a1b1c]"
                aria-label="Interactive map of Chiplun"
            />
        </div>
    );
};
type LeafletLike = {
    map: (
        element: HTMLElement,
        options: object,
    ) => {
        setView: (center: [number, number], zoom: number) => LeafletMap;
    };

    tileLayer: (
        url: string,
        options: object,
    ) => {
        addTo: (map: LeafletMap) => void;
    };

    marker: (position: [number, number]) => {
        addTo: (map: LeafletMap) => {
            bindPopup: (text: string) => void;
        };
    };
};

type LeafletMap = {
    remove: () => void;
};

const StatCard = ({
    label,
    value,
    sub,
}: {
    label: string;
    value: string;
    sub: string;
}) => (
    <div className="notepad-card transition-colors group">
        <div className="text-[8px] md:text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1 md:mb-2">
            {label}
        </div>

        <div className="text-base md:text-xl font-medium text-foreground group-hover:text-foreground transition-colors">
            {value}
        </div>

        <div className="text-[10px] md:text-sm text-muted-foreground mt-0.5 md:mt-1">
            {sub}
        </div>
    </div>
);

const TechSection = ({
    title,
    skills,
    icon,
}: {
    title: string;
    skills: {
        name: string;
        icon?: string;
        image?: string;
    }[];
    icon: React.ReactNode;
}) => (
    <div className="space-y-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/80">
            {icon}
            <span>{title}</span>
        </div>

        <TooltipProvider delayDuration={80}>
            <div className="flex flex-wrap gap-x-6 gap-y-5">
                {skills.map((skill) => (
                    <Tooltip key={skill.name}>
                        <TooltipTrigger asChild>
                            <button
                                className="
                                    group
                                    flex h-9 w-9 items-center justify-center
                                    transition-all duration-200
                                    hover:-translate-y-1
                                    hover:scale-110
                                    active:scale-95
                "
                            >
                                {skill.image ? (
                                    <img
                                        src={skill.image}
                                        alt={skill.name}
                                        className="h-8 w-8 object-contain"
                                    />
                                ) : (
                                    <i
                                        className={`${skill.icon} text-[34px] transition-transform duration-200 group-hover:scale-105`}
                                    />
                                )}
                            </button>
                        </TooltipTrigger>

                        <TooltipContent side="top">
                            <p>{skill.name}</p>
                        </TooltipContent>
                    </Tooltip>
                ))}
            </div>
        </TooltipProvider>
    </div>
);

const StackContent = () => (
    <div className="space-y-8">
        <div className="flex items-center gap-3">
            <h2 className="font-manrope text-xl font-bold tracking-tight text-foreground">
                Technical Arsenal
            </h2>
        </div>

        <div className="grid gap-7">
            <TechSection
                title="Core Languages"
                icon={<Globe size={14} />}
                skills={[
                    { name: "TypeScript", icon: "devicon-typescript-plain colored" },
                    { name: "Python", icon: "devicon-python-plain colored" },
                    { name: "Rust", icon: "devicon-rust-original colored" },
                    { name: "Go", icon: "devicon-go-original-wordmark colored" },
                    { name: "C++", icon: "devicon-cplusplus-plain colored" },
                    { name: "PostgreSQL", icon: "devicon-postgresql-plain colored" },
                ]}
            />

            <TechSection
                title="Frontend & Product"
                icon={<Layers size={14} />}
                skills={[
                    { name: "Next.js", icon: "devicon-nextjs-plain colored" },
                    { name: "React", icon: "devicon-react-original colored" },
                    { name: "Tailwind CSS", icon: "devicon-tailwindcss-original colored" },
                    { name: "Framer Motion", icon: "devicon-framermotion-original colored" },
                    { name: "SvelteKit", icon: "devicon-svelte-plain colored" },
                    { name: "Notion", icon: "devicon-notion-plain colored" },
                    { name: "tldraw", image: "/tldraw.png" },
                ]}
            />

            <TechSection
                title="Backend & AI"
                icon={<Cpu size={14} />}
                skills={[
                    { name: "Node.js", icon: "devicon-nodejs-plain colored" },
                    { name: "Supabase", icon: "devicon-supabase-plain colored" },
                    { name: "Redis", icon: "devicon-redis-plain colored" },
                    { name: "Prisma", icon: "devicon-prisma-original colored" },
                    {
                        name: "Amazon Bedrock",
                        icon: "devicon-amazonwebservices-plain-wordmark colored",
                    },
                    { name: "OpenCV", icon: "devicon-opencv-plain colored" },
                    { name: "Pandas", icon: "devicon-pandas-plain colored" },
                    { name: "OpenAI", icon: "devicon-openai-plain colored" },
                ]}
            />

            <TechSection
                title="Infrastructure & Web3"
                icon={<Server size={14} />}
                skills={[
                    { name: "Docker", icon: "devicon-docker-plain colored" },
                    { name: "Git", icon: "devicon-git-plain colored" },
                    { name: "GitHub", icon: "devicon-github-original" },
                    { name: "Linux", icon: "devicon-linux-plain colored" },
                    { name: "Vercel", icon: "devicon-vercel-original" },
                    { name: "Cloudflare", icon: "devicon-cloudflare-plain colored" },
                    { name: "AWS", icon: "devicon-amazonwebservices-plain-wordmark colored" },
                    { name: "Starknet", image: "/starknet-logo.svg" },
                ]}
            />
        </div>
    </div>
);

const ProjectsContent = () => {
    const items = [
        {
            title: "Autonmis",
            tag: "Intern",
            role: "Full-Stack Developer",
            built:
                "Built a real-time incident tracking system for organizations, enabling cross-team communication and status visibility. Developed scalable UI and UX (dashboards, metrics, filters) with robust state management, Kanban-based workflows, and worker-driven validation. Learning more about AI systems in organizations and building those out.",
        },
        {
            title: "Mindbridge",
            tag: "Startup",
            role: "Frontend & AI Engineer",
            built:
                "Engineered the frontend architecture and currently developing the AI infrastructure. Implementing NLP models to identify latent emotional distress patterns in students, with automated real-time escalation ways.",
        },
        {
            title: "prismlabs",
            tag: "Club",
            role: "President",
            built:
                "Leading a community of 42+ student builders. Organizing major technical events, driving membership growth, and managing campus-wide development initiatives.",
        },
        {
            title: "Stealth Startup",
            tag: "Startup",
            role: "Developer",
            built:
                "Conducted R&D on autonomous voice agents for clinical environments. Orchestrated sandbox workflows using n8n, Botpress, and Plivo to simulate hostility detection and automate patient call triage.",
        },
        {
            title: "GDG MITWPU",
            tag: "Club",
            role: "Tech Member",
            built:
                "Facilitated technical workshops and community events. Assisted in organizing hackathons and managing community engagement for 500+ student developers.",
        },
        {
            title: "AWS Cloud Club",
            tag: "Club",
            role: "Hackathon & Design Member",
            built:
                "Contributed to the design team for club assets and branding. Participated in cloud-focused hackathons and student competitions.",
        },
    ];

    const [openItem, setOpenItem] = useState<string | null>(items[0].title);

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-3 mb-8">
                <FolderGit2 className="text-muted-foreground" size={20} />
                <h2 className="text-xl font-bold text-foreground tracking-tight font-manrope">
                    Work Experience
                </h2>
            </div>

            <div className="grid gap-3">
                {items.map((item) => {
                    const isOpen = openItem === item.title;
                    return (
                        <div
                            key={item.title}
                            className={`notepad-card text-foreground backdrop-blur-sm transition-all duration-200 ${isOpen ? "border-foreground/40 shadow-[0_10px_30px_-20px_hsl(var(--foreground)/0.45)]" : "hover:border-foreground/20"}`}
                        >
                            <button
                                type="button"
                                onClick={() => setOpenItem(isOpen ? null : item.title)}
                                className="w-full flex items-start justify-between gap-3 p-0 text-left"
                            >
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-semibold text-foreground font-manrope">
                                            {item.title}
                                        </span>
                                        <Kbd className="uppercase text-[9px] px-1.5 py-0.5 h-auto font-mono font-medium tracking-wide">
                                            {item.tag}
                                        </Kbd>
                                    </div>
                                    <div className="text-xs font-medium text-muted-foreground">
                                        {item.role}
                                    </div>
                                </div>
                                <motion.span
                                    animate={{ rotate: isOpen ? 90 : 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="text-muted-foreground mt-1"
                                >
                                    <ArrowRight size={16} />
                                </motion.span>
                            </button>

                            <AnimatePresence initial={false}>
                                {isOpen && (
                                    <motion.div
                                        initial={{ gridTemplateRows: "0fr", opacity: 0 }}
                                        animate={{ gridTemplateRows: "1fr", opacity: 1 }}
                                        exit={{ gridTemplateRows: "0fr", opacity: 0 }}
                                        transition={{ duration: 0.25, ease: "easeInOut" }}
                                        className="grid overflow-hidden"
                                    >
                                        <div className="min-h-0">
                                            <div className="pt-4 text-sm text-muted-foreground leading-relaxed">
                                                <span className="font-medium text-foreground">
                                                    What I Built:
                                                </span>{" "}
                                                {item.built}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const XIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="currentColor"
        viewBox="0 0 256 256"
        {...props}
    >
        {" "}
        <path d="M214.75,211.71l-62.6-98.38,61.77-67.95a8,8,0,0,0-11.84-10.76L143.24,99.34,102.75,35.71A8,8,0,0,0,96,32H48a8,8,0,0,0-6.75,12.3l62.6,98.37-61.77,68a8,8,0,1,0,11.84,10.76l58.84-64.72,40.49,63.63A8,8,0,0,0,160,224h48a8,8,0,0,0,6.75-12.29ZM164.39,208,62.57,48h29L193.43,208Z"></path>
    </svg>
);

const GithubIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="currentColor"
        viewBox="0 0 256 256"
        {...props}
    >
        <rect width="256" height="256" fill="none" />
        <path
            d="M208,104v8a48,48,0,0,1-48,48H136a32,32,0,0,1,32,32v40H104V192a32,32,0,0,1,32-32H112a48,48,0,0,1-48-48v-8a49.28,49.28,0,0,1,8.51-27.3A51.92,51.92,0,0,1,76,32a52,52,0,0,1,43.83,24h32.34A52,52,0,0,1,196,32a51.92,51.92,0,0,1,3.49,44.7A49.28,49.28,0,0,1,208,104Z"
            opacity="0.2"
        />
        <path d="M208.3,75.68A59.74,59.74,0,0,0,202.93,28,8,8,0,0,0,196,24a59.75,59.75,0,0,0-48,24H124A59.75,59.75,0,0,0,76,24a8,8,0,0,0-6.93,4,59.78,59.78,0,0,0-5.38,47.68A58.14,58.14,0,0,0,56,104v8a56.06,56.06,0,0,0,48.44,55.47A39.8,39.8,0,0,0,96,192v8H72a24,24,0,0,1-24-24A40,40,0,0,0,8,136a8,8,0,0,0,0,16,24,24,0,0,1,24,24,40,40,0,0,0,40,40H96v16a8,8,0,0,0,16,0V192a24,24,0,0,1,48,0v40a8,8,0,0,0,16,0V192a39.8,39.8,0,0,0-8.44-24.53A56.06,56.06,0,0,0,216,112v-8A58,58,0,0,0,208.3,75.68ZM200,112a40,40,0,0,1-40,40H112a40,40,0,0,1-40-40v-8a41.74,41.74,0,0,1,6.9-22.48A8,8,0,0,0,80,73.83a43.81,43.81,0,0,1,.79-33.58,43.88,43.88,0,0,1,32.32,20.06A8,8,0,0,0,119.82,64h32.35a8,8,0,0,0,6.74-3.69,43.87,43.87,0,0,1,32.32-20.06A43.81,43.81,0,0,1,192,73.83a8.09,8.09,0,0,0,1,7.65A41.76,41.76,0,0,1,200,104Z" />
    </svg>
);

const LinkedinIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="currentColor"
        viewBox="0 0 256 256"
        {...props}
    >
        <rect width="256" height="256" fill="none" />
        <path
            d="M224,40V216a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8H216A8,8,0,0,1,224,40Z"
            opacity="0.2"
        />
        <path d="M216,24H40A16,16,0,0,0,24,40V216a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V40A16,16,0,0,0,216,24Zm0,192H40V40H216V216ZM96,112v64a8,8,0,0,1-16,0V112a8,8,0,0,1,16,0Zm88,28v36a8,8,0,0,1-16,0V140a20,20,0,0,0-40,0v36a8,8,0,0,1-16,0V112a8,8,0,0,1,15.79-1.78A36,36,0,0,1,184,140ZM100,84A12,12,0,1,1,88,72,12,12,0,0,1,100,84Z" />
    </svg>
);

const MailIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="currentColor"
        viewBox="0 0 256 256"
        {...props}
    >
        <rect width="256" height="256" fill="none" />
        <path d="M224,56l-96,88L32,56Z" opacity="0.2" />
        <path d="M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48ZM203.43,64,128,133.15,52.57,64ZM216,192H40V74.19l82.59,75.71a8,8,0,0,0,10.82,0L216,74.19V192Z" />
    </svg>
);

const ContactContent = () => (
    <div className="h-full flex flex-col justify-center items-center py-6">
        <div className="notepad-card w-16 h-16 text-foreground flex items-center justify-center mb-8 shadow-2xl">
            <Mail size={24} />
        </div>

        <h2 className="text-3xl font-bold text-foreground mb-3 text-center tracking-tight font-manrope">
            Open to Work
        </h2>
        <p className="text-muted-foreground text-center max-w-sm mb-12 text-sm">
            I&apos;m currently looking for internships in Full Stack Engineering,
            Startups, and Applied AI.
        </p>

        <div className="w-full max-w-md flex flex-col gap-3">
            <Link href="/resume" className="block">
                <SocialButton
                    icon={<FileText size={16} />}
                    label="Resume"
                    sub="View my CV"
                />
            </Link>
            <div className="relative group/gh">
                <SocialButton
                    href="https://github.com/hebuildapps"
                    icon={<GithubIcon className="w-4 h-4" />}
                    label="GitHub"
                    sub="@hebuildapps"
                />
                <div className="absolute top-full left-0 w-full pt-2 opacity-0 group-hover/gh:opacity-100 transition-all duration-300 pointer-events-none z-50 hidden md:block translate-y-2 group-hover/gh:translate-y-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="https://ghchart.rshah.org/hebuildapps"
                        alt="GitHub Contribution Heatmap"
                        className="w-full rounded-lg shadow-lg"
                    />
                </div>
            </div>
            <SocialButton
                href="https://leetcode.com/u/heramb0x1/"
                icon={<Code2 size={16} />}
                label="LeetCode"
                sub="heramb0x1"
            />
        </div>

        <div className="flex items-center justify-center gap-6 pt-6">
            <a
                href="mailto:salunkheheramb@gmail.com"
                className="text-muted-foreground hover:text-foreground transition-colors"
            >
                <MailIcon className="w-5 h-5" />
            </a>
            <a
                href="https://x.com/hebuildapps"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
            >
                <XIcon className="w-5 h-5" />
            </a>
            <a
                href="https://www.linkedin.com/in/heramb-salunkhe"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
            >
                <LinkedinIcon className="w-5 h-5" />
            </a>
        </div>
    </div>
);

const SocialButton = ({
    href,
    icon,
    label,
    sub,
}: {
    href?: string;
    icon: React.ReactNode;
    label: string;
    sub: string;
}) => {
    if (href) {
        return (
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="notepad-card flex items-center gap-4 hover:border-foreground/20 transition-all group"
            >
                <div className="text-foreground group-hover:text-foreground transition-colors">
                    {icon}
                </div>
                <div className="flex-1">
                    <div className="font-medium text-sm text-foreground">{label}</div>
                    <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                        {sub}
                    </div>
                </div>
                <span className="relative inline-flex h-3.5 w-3.5 sm:h-3.5 sm:w-3.5">
                    {/* Static base line */}
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 256 256"
                        className="absolute inset-0 h-full w-full fill-current text-emerald-400"
                    >
                        <path d="M224,216a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,216Z" />
                    </svg>

                    {/* Animated arrow */}
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="56 48 152 136"
                        className="absolute inset-0 h-2.5 w-2.5 fill-current text-emerald-400 transition-all duration-300 ease-out -translate-x-[-2.5px] translate-y-[1px] group-hover:translate-x-[4px] group-hover:-translate-y-[0.5px] group-hover:opacity-100"
                    >
                        <path d="M80,176a8,8,0,0,0,5.66-2.34L184,75.31V152a8,8,0,0,0,16,0V56a8,8,0,0,0-8-8H96a8,8,0,0,0,0,16h76.69L74.34,162.34A8,8,0,0,0,80,176Z" />
                    </svg>
                </span>
            </a>
        );
    }

    return (
        <div className="notepad-card flex items-center gap-4 hover:border-foreground/20 transition-all group cursor-pointer">
            <div className="text-foreground group-hover:text-foreground transition-colors">
                {icon}
            </div>
            <div className="flex-1">
                <div className="font-medium text-sm text-foreground">{label}</div>
                <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                    {sub}
                </div>
            </div>
            <span className="relative inline-flex h-3.5 w-3.5 sm:h-3.5 sm:w-3.5">
                {/* Static base line */}
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 256 256"
                    className="absolute inset-0 h-full w-full fill-current text-emerald-400"
                >
                    <path d="M224,216a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,216Z" />
                </svg>

                {/* Animated arrow */}
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="56 48 152 136"
                    className="absolute inset-0 h-2.5 w-2.5 fill-current text-emerald-400 transition-all duration-300 ease-out -translate-x-[-2.5px] translate-y-[1px] group-hover:translate-x-[4px] group-hover:-translate-y-[0.5px] group-hover:opacity-100"
                >
                    <path d="M80,176a8,8,0,0,0,5.66-2.34L184,75.31V152a8,8,0,0,0,16,0V56a8,8,0,0,0-8-8H96a8,8,0,0,0,0,16h76.69L74.34,162.34A8,8,0,0,0,80,176Z" />
                </svg>
            </span>
        </div>
    );
};
