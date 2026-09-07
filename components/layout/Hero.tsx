'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Hero() {
    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-sky-50/30  pb-20 pt-8 ">
            {/* Background Ambient Glows */}
            <div
                className="absolute top-0 right-1/4 -z-10 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-[#1D70B8]/10 blur-3xl pointer-events-none"
                aria-hidden="true"
            />
            <div
                className="absolute -bottom-10 left-1/4 -z-10 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-[#E5A93C]/10 blur-3xl pointer-events-none"
                aria-hidden="true"
            />

            {/* Subtle background grid pattern */}
            <div
                className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#e2e8f015_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f015_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_30%,#000_70%,transparent_100%)] pointer-events-none"
                aria-hidden="true"
            />

            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">

                    {/* ================= Left Column: Content & Actions ================= */}
                    <div className="text-center lg:col-span-7 lg:text-left">


                        {/* Primary Headline */}
                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl sm:leading-tight lg:leading-[1.15]">
                            Manage your school{' '}
                            <span className="block mt-1 sm:mt-2 bg-gradient-to-r from-[#0F3B66] via-[#1D70B8] to-[#E5A93C] bg-clip-text text-transparent pb-1">
                                Empower your students.
                            </span>
                        </h1>

                        {/* Description */}
                        <p className="mt-6 text-base sm:text-lg leading-relaxed text-slate-600 max-w-2xl mx-auto lg:mx-0">
                            A modern, unified operating system for educational excellence. Streamline attendance,
                            gradebooks, schedules, and student early-warning metrics with role-specific portals for administrators,
                            teachers, students, and parents.
                        </p>

                        {/* Action Buttons */}
                        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                            <Link
                                href="/login"
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-[#1D70B8]/20 transition-all duration-150 hover:from-[#0d3359] hover:to-[#175b96] hover:shadow-lg hover:shadow-[#1D70B8]/30 hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-[#1D70B8] focus:ring-offset-2"
                            >
                                <span>Sign In to Portal</span>
                                <svg className="w-4 h-4 text-sky-200 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </Link>

                            <a
                                href="#features"
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-700 shadow-xs transition-all duration-150 hover:bg-slate-50 hover:border-[#1D70B8]/40 hover:text-[#0F3B66] active:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1D70B8] focus:ring-offset-2"
                            >
                                <span>Explore Modules</span>
                                <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </a>
                        </div>

                        {/* Quick Trust / Stats Badges */}

                    </div>

                    {/* ================= Right Column: High-Fidelity App Showcase ================= */}
                    <div className="relative mx-auto w-full max-w-lg lg:col-span-5 lg:max-w-none">
                        {/* Glow accent behind mockup */}
                        <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-[#0F3B66] via-[#1D70B8] to-[#E5A93C] opacity-20 blur-xl transition-all" />

                        {/* Mockup Frame / Container */}
                        <div className="relative rounded-2xl border border-slate-200/80 bg-white p-2 sm:p-3 shadow-2xl shadow-slate-900/10 backdrop-blur-xl">
                            {/* Window Topbar */}
                            <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 bg-slate-50/70 rounded-t-xl mb-2">
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                                </div>
                                <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-white px-2.5 py-0.5 rounded-md border border-slate-200/70 shadow-2xs">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#1D70B8]" />
                                    <span>schoolbrain.portal</span>
                                </div>
                                <div className="w-8" />
                            </div>

                            {/* Main Preview Image */}
                            <div className="relative overflow-hidden rounded-xl border border-slate-100 bg-slate-50 aspect-4/3 sm:aspect-4/3">
                                <Image
                                    src="/images/dashboard_preview.jpg"
                                    alt="School Brain Dashboard Preview"
                                    width={1024}
                                    height={768}
                                    priority
                                    className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-[1.02]"
                                />
                            </div>

                            {/* Floating Overlay Card 1: Attendance Highlight */}
                            <div className="absolute -bottom-5 -left-3 sm:-left-6 hidden sm:flex items-center gap-3 rounded-xl border border-slate-200/90 bg-white/95 p-3 shadow-xl backdrop-blur-md">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-900">Attendance Synced</p>
                                    <p className="text-[11px] font-medium text-emerald-600">+4.8% improvement this term</p>
                                </div>
                            </div>

                            {/* Floating Overlay Card 2: AI Alert Highlight */}
                            <div className="absolute -top-4 -right-2 sm:-right-5 flex items-center gap-2.5 rounded-xl border border-[#E5A93C]/30 bg-white/95 px-3 py-2 shadow-lg backdrop-blur-md">
                                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#E5A93C]/15 text-[#E5A93C]">
                                    <span className="text-xs">⚡</span>
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold text-[#0F3B66]">Smart Insights</p>
                                    <p className="text-[10px] text-slate-500">Real-time alerts active</p>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}