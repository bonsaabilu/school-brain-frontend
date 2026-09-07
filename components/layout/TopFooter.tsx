'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
    ArrowRight,
    Sparkles,
    Mail,
    Send,
    Check
} from 'lucide-react';

export default function TopFooter() {
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);

    const handleSubscribe = (e: React.FormEvent) => {
        e.preventDefault();
        if (email.trim()) {
            setSubscribed(true);
            setTimeout(() => {
                setEmail('');
                setSubscribed(false);
            }, 4000);
        }
    };

    return (
        <section id="contact" className="relative overflow-hidden bg-white py-14 sm:py-20 scroll-mt-20 border-t border-slate-100">
            {/* Background Soft Glow Orbs */}
            <div
                className="absolute top-1/2 left-1/4 -z-10 h-72 w-72 -translate-y-1/2 rounded-full bg-[#1D70B8]/5 blur-3xl pointer-events-none"
                aria-hidden="true"
            />
            <div
                className="absolute top-1/2 right-1/4 -z-10 h-72 w-72 -translate-y-1/2 rounded-full bg-[#E5A93C]/10 blur-3xl pointer-events-none"
                aria-hidden="true"
            />

            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Smart Light Banner Card */}
                <div className="relative rounded-3xl border border-slate-200/80 bg-gradient-to-b from-slate-50 via-white to-sky-50/40 p-8 sm:p-14 shadow-xl shadow-slate-900/5 overflow-hidden text-center">
                    {/* Subtle grid pattern background */}
                    <div
                        className="absolute inset-0 bg-[linear-gradient(to_right,#0F3B6608_1px,transparent_1px),linear-gradient(to_bottom,#0F3B6608_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none"
                        aria-hidden="true"
                    />

                    <div className="relative z-10 max-w-4xl mx-auto">
                        {/* Smart Pill Badge */}


                        {/* Smart Headline */}
                        <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl leading-tight">
                            Elevate your entire school with{' '}
                            <span className="bg-gradient-to-r from-[#0F3B66] via-[#1D70B8] to-[#E5A93C] bg-clip-text text-transparent">
                                School Brain
                            </span>
                        </h2>

                        {/* Subtitle */}
                        <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
                            Join progressive institutions centralizing student attendance, faculty workloads,
                            grading workflows, and AI-powered academic intervention in one seamless platform.
                        </p>

                        {/* Action Buttons */}
                        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                href="/login"
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-8 py-3.5 text-sm font-bold text-white shadow-md shadow-[#1D70B8]/20 transition-all duration-200 hover:from-[#0c2f52] hover:to-[#175b96] hover:shadow-lg hover:shadow-[#1D70B8]/30 hover:-translate-y-0.5 active:translate-y-0"
                            >
                                <span>Get Started with School Brain</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>

                            <a
                                href="mailto:support@schoolbrain.com"
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-8 py-3.5 text-sm font-semibold text-slate-700 shadow-xs transition-all duration-200 hover:bg-slate-50 hover:border-[#1D70B8]/40 hover:text-[#0F3B66] hover:-translate-y-0.5 active:translate-y-0"
                            >
                                <Mail className="h-4 w-4 text-[#1D70B8]" />
                                <span>Contact Team</span>
                            </a>
                        </div>

                        {/* Newsletter / Briefings Box */}
                        <div className="mt-12 pt-8 border-t border-slate-200/80">
                            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-5 sm:p-7 shadow-xs backdrop-blur-xs text-left">
                                <div className="flex flex-col md:flex-row items-center justify-between gap-5">
                                    <div className="text-center md:text-left space-y-1">
                                        <div className="flex items-center justify-center md:justify-start gap-2">
                                            <span className="flex h-2 w-2 rounded-full bg-[#1D70B8]"></span>
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D70B8]">
                                                Institutional Briefings
                                            </span>
                                        </div>
                                        <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                                            Stay informed with School Brain updates
                                        </h3>
                                        <p className="text-xs text-slate-500">
                                            Get changelogs, feature releases, and modern school governance insights.
                                        </p>
                                    </div>

                                    {/* Subscription Form */}
                                    <form onSubmit={handleSubscribe} className="w-full md:w-auto shrink-0 md:min-w-[340px]">
                                        {subscribed ? (
                                            <div className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 py-2.5 px-4 text-xs font-semibold text-emerald-700 w-full">
                                                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                                                <span>Thank you for subscribing!</span>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col sm:flex-row items-center gap-2 w-full">
                                                <div className="relative w-full">
                                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                                    <input
                                                        type="email"
                                                        value={email}
                                                        onChange={(e) => setEmail(e.target.value)}
                                                        placeholder="Enter your email"
                                                        required
                                                        className="w-full rounded-xl border border-slate-300 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D70B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D70B8]/20 transition-all"
                                                    />
                                                </div>
                                                <button
                                                    type="submit"
                                                    className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition-all hover:from-[#0c2f52] hover:to-[#175b96] hover:shadow-md cursor-pointer active:scale-98"
                                                >
                                                    <span>Subscribe</span>
                                                    <Send className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        )}
                                    </form>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </section>
    );
}