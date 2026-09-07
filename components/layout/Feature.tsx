'use client';

import React, { useRef, useEffect, useState } from 'react';
import {
    Users,
    GraduationCap,
    BookOpen,
    ClipboardCheck,
    BarChart3,
    Sparkles,
    TrendingDown,
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    BrainCircuit,
    BellRing,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import Link from 'next/link';

interface FeatureItem {
    icon: React.ElementType;
    title: string;
    tag?: string;
    isFeatured?: boolean;
}

const features: FeatureItem[] = [
    {
        icon: Sparkles,
        title: "AI Early Support & Insights",
        tag: "AI Powered",
        isFeatured: true,
    },
    {
        icon: Users,
        title: "Student Management",
        tag: "Core Portal",
    },
    {
        icon: GraduationCap,
        title: "Teacher Workspace",
        tag: "Productivity",
    },
    {
        icon: ClipboardCheck,
        title: "Attendance Tracking",
        tag: "Real-time",
    },
    {
        icon: BarChart3,
        title: "Grades & Academic Trends",
        tag: "Analytics",
    },
    {
        icon: BookOpen,
        title: "Classes & Curriculum",
        tag: "Administration",
    },
];

// Repeat features 3 times so the single row has 18 cards and continuously scrolls on any screen size
const displayFeatures = [...features, ...features, ...features];

export default function Features() {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [isHovered, setIsHovered] = useState(false);

    // Continuous auto-scroll effect
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        let animationFrameId: number;
        let lastTimestamp = performance.now();

        const step = (timestamp: number) => {
            const elapsed = timestamp - lastTimestamp;
            lastTimestamp = timestamp;

            if (!isHovered && container) {
                // Scroll speed: approx 0.8px per 16ms
                const delta = (elapsed / 16) * 0.9;
                container.scrollLeft += delta;

                // Infinite loop wrap-around: when reaching half the scrollWidth, reset seamlessly
                if (container.scrollLeft >= container.scrollWidth / 2) {
                    container.scrollLeft = 0;
                }
            }

            animationFrameId = requestAnimationFrame(step);
        };

        animationFrameId = requestAnimationFrame(step);

        return () => {
            cancelAnimationFrame(animationFrameId);
        };
    }, [isHovered]);

    // Manual click navigation buttons
    const handleManualScroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const scrollAmount = direction === 'left' ? -260 : 260;
            scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <section id="features" className="relative overflow-hidden bg-white py-14 sm:py-20 border-t border-slate-100 scroll-mt-16 sm:scroll-mt-20">
            {/* Background Ambient Accents */}
            <div
                className="absolute top-1/2 left-0 -z-10 h-80 w-80 -translate-y-1/2 rounded-full bg-[#1D70B8]/5 blur-3xl pointer-events-none"
                aria-hidden="true"
            />
            <div
                className="absolute bottom-0 right-0 -z-10 h-80 w-80 rounded-full bg-[#E5A93C]/5 blur-3xl pointer-events-none"
                aria-hidden="true"
            />

            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="mx-auto max-w-3xl text-center">
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#1D70B8]/10 px-3.5 py-1 text-xs font-bold text-[#0F3B66]">
                        <span className="h-2 w-2 rounded-full bg-[#1D70B8]" />
                        Comprehensive School Platform
                    </div>

                    <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl md:text-4xl">
                        Everything your school needs,{' '}
                        <span className="bg-gradient-to-r from-[#0F3B66] via-[#1D70B8] to-[#E5A93C] bg-clip-text text-transparent">
                            backed by intelligent data
                        </span>
                    </h2>

                    <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
                        School Brain connects teachers, administrators, parents, and students into one synchronized workspace
                        with proactive alerts and actionable student performance analytics.
                    </p>
                </div>

                {/* ================= ONE SINGLE ROW SCROLLING CAROUSEL ================= */}
                <div
                    className="relative mt-8 sm:mt-10"
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    {/* Left Scroll Navigation Button */}
                    <button
                        type="button"
                        onClick={() => handleManualScroll('left')}
                        aria-label="Scroll left"
                        className="absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-30 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-lg transition-all hover:bg-slate-50 hover:text-[#0F3B66] hover:scale-110 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#1D70B8]"
                    >
                        <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                    </button>

                    {/* Right Scroll Navigation Button */}
                    <button
                        type="button"
                        onClick={() => handleManualScroll('right')}
                        aria-label="Scroll right"
                        className="absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-30 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-lg transition-all hover:bg-slate-50 hover:text-[#0F3B66] hover:scale-110 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#1D70B8]"
                    >
                        <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                    </button>

                    {/* Edge Gradient Fades */}
                    <div
                        className="pointer-events-none absolute left-0 top-0 bottom-0 z-20 w-8 sm:w-16 bg-gradient-to-r from-white via-white/80 to-transparent"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute right-0 top-0 bottom-0 z-20 w-8 sm:w-16 bg-gradient-to-l from-white via-white/80 to-transparent"
                        aria-hidden="true"
                    />

                    {/* The Strictly Single-Row Scrolling Container */}
                    <div
                        ref={scrollContainerRef}
                        className="flex flex-nowrap gap-4 overflow-x-auto scroll-smooth no-scrollbar py-3 px-3 sm:px-6 w-full"
                    >
                        {displayFeatures.map((feature, idx) => {
                            const Icon = feature.icon;
                            const isAi = feature.isFeatured;

                            return (
                                <div
                                    key={`${feature.title}-${idx}`}
                                    className={`group relative w-[190px] sm:w-[220px] shrink-0 rounded-xl p-4 transition-all duration-200 flex flex-col justify-between ${isAi
                                            ? "border-2 border-[#E5A93C]/60 bg-gradient-to-br from-amber-50/50 via-white to-sky-50/40 shadow-md shadow-[#E5A93C]/10 hover:shadow-lg hover:border-[#E5A93C] hover:-translate-y-0.5"
                                            : "border border-slate-200/90 bg-white shadow-xs hover:border-[#1D70B8]/40 hover:shadow-md hover:shadow-slate-900/5 hover:-translate-y-0.5"
                                        }`}
                                >
                                    {/* Top Row: Icon + Badge */}
                                    <div className="flex items-start justify-between gap-2">
                                        <div
                                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-110 ${isAi
                                                    ? "bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-xs"
                                                    : "bg-sky-50 text-[#1D70B8] border border-sky-100"
                                                }`}
                                        >
                                            <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                                        </div>

                                        {feature.tag && (
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${isAi
                                                        ? "bg-[#E5A93C]/20 text-[#0F3B66] border border-[#E5A93C]/40"
                                                        : "bg-slate-100 text-slate-600"
                                                    }`}
                                            >
                                                {isAi && <Sparkles className="w-2.5 h-2.5 text-[#E5A93C] animate-pulse" />}
                                                {feature.tag}
                                            </span>
                                        )}
                                    </div>

                                    {/* Card Title */}
                                    <h3 className="mt-3.5 text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#0F3B66] transition-colors leading-snug line-clamp-2">
                                        {feature.title}
                                    </h3>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* ================= Deep Dive AI Spotlight Panel ================= */}



            </div>
        </section>
    );
}