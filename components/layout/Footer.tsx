'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
    Mail,
    Phone,
    MapPin,
    Clock,
    ArrowUpRight,
    ArrowUp,
    Headphones
} from 'lucide-react';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    const scrollToTop = () => {
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <footer className="relative bg-[#0F3B66] text-slate-300 border-t border-[#1D70B8]/30 overflow-hidden">
            {/* Top Brand Spectrum Line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#E5A93C] via-[#1D70B8] to-[#0F3B66] opacity-90"></div>

            {/* Subtle background glow effect */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-[#1D70B8]/10 blur-3xl pointer-events-none"></div>

            <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
                {/* ================= Main 4-Column Grid ================= */}
                <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">

                    {/* Col 1: Brand & Institutional Identity (4 cols) */}
                    <div className="lg:col-span-4 space-y-7">
                        <Link href="/" className="inline-flex items-center gap-4 group focus:outline-none">
                            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-2.5 shadow-lg ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-105 group-hover:shadow-white/10">
                                <Image
                                    src="/images/logo.png"
                                    alt="School Brain Logo"
                                    width={48}
                                    height={48}
                                    className="h-full w-full object-contain drop-shadow-sm"
                                />
                            </div>
                            <div>
                                <span className="text-2xl font-black text-white tracking-tight block leading-none drop-shadow-sm">
                                    School Brain
                                </span>
                                <span className="text-[11px] font-extrabold text-[#E5A93C] uppercase tracking-wider block mt-2">
                                    Systems &amp; Analytics
                                </span>
                            </div>
                        </Link>

                        <p className="text-sm leading-relaxed text-slate-300 max-w-sm">
                            The intelligent school operating system built to streamline administration,
                            empower educators, engage parents, and deliver predictive student support.
                        </p>

                        {/* Social Links */}
                        <div className="flex items-center gap-3.5 pt-2">
                            {/* LinkedIn */}
                            <a
                                href="https://linkedin.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="School Brain LinkedIn"
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 shadow-sm transition-all hover:border-[#00A8E8]/50 hover:text-white hover:bg-[#00A8E8]/10 hover:-translate-y-1"
                            >
                                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.47 1.47 0 0 0 1.47-1.47 1.47 1.47 0 0 0-1.47-1.47 1.47 1.47 0 0 0-1.47 1.47c0 .81.66 1.47 1.47 1.47m1.39 9.74v-8.37H5.07v8.37h2.78Z" />
                                </svg>
                            </a>
                            {/* X (Twitter) */}
                            <a
                                href="https://twitter.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="School Brain X"
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 shadow-sm transition-all hover:border-white/40 hover:text-white hover:bg-white/10 hover:-translate-y-1"
                            >
                                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                </svg>
                            </a>
                            {/* YouTube */}
                            <a
                                href="https://youtube.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="School Brain YouTube"
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 shadow-sm transition-all hover:border-red-500/50 hover:text-red-400 hover:bg-red-500/10 hover:-translate-y-1"
                            >
                                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                                    <path d="m10 15 5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 2c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z" />
                                </svg>
                            </a>
                        </div>
                    </div>

                    {/* Col 2: Platform Solutions (2 cols) */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="border-b border-white/10 pb-3">
                            <h3 className="text-xs font-black uppercase tracking-widest text-white">
                                Platform
                            </h3>
                        </div>
                        <ul className="space-y-4 text-sm">
                            {[
                                { label: 'Student Records (SIS)', href: '/#features' },
                                { label: 'Teacher Workspace', href: '/#features' },
                                { label: 'Live Attendance Sync', href: '/#features' },
                                { label: 'Gradebook & GPA', href: '/#features' },
                                { label: 'Class Scheduling', href: '/#features' },
                            ].map((item, idx) => (
                                <li key={idx}>
                                    <Link
                                        href={item.href}
                                        className="inline-flex items-center gap-3 text-slate-300 hover:text-white hover:translate-x-1.5 transition-all duration-200 group font-medium"
                                    >
                                        <span className="h-1.5 w-1.5 rounded-full bg-slate-500 group-hover:bg-[#00A8E8] transition-colors shadow-sm"></span>
                                        <span>{item.label}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Col 3: Role Portals (2 cols) */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="border-b border-white/10 pb-3">
                            <h3 className="text-xs font-black uppercase tracking-widest text-white">
                                Portals
                            </h3>
                        </div>
                        <ul className="space-y-4 text-sm">
                            {[
                                { role: 'Super Admin', badge: 'Full Control' },
                                { role: 'School Principal', badge: 'Console' },
                                { role: 'Teacher Access', badge: 'Class' },
                                { role: 'Student Portal', badge: 'Learn' },
                                { role: 'Parent Community', badge: 'Connect' },
                            ].map((item, idx) => (
                                <li key={idx}>
                                    <Link
                                        href="/login"
                                        className="inline-flex items-center justify-between w-full text-slate-300 hover:text-white hover:translate-x-1.5 transition-all duration-200 group font-medium"
                                    >
                                        <span className="flex items-center gap-3">
                                            <span className="h-1.5 w-1.5 rounded-full bg-slate-500 group-hover:bg-[#E5A93C] transition-colors shadow-sm"></span>
                                            <span>{item.role}</span>
                                        </span>
                                        <ArrowUpRight className="h-3.5 w-3.5 text-slate-500 opacity-0 group-hover:opacity-100 group-hover:text-[#E5A93C] transition-all -translate-x-2 group-hover:translate-x-0" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Col 4: Contact Info & Support Card (4 cols) */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="border-b border-white/10 pb-3">
                            <h3 className="text-xs font-black uppercase tracking-widest text-white">
                                Contact &amp; Support
                            </h3>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-5 backdrop-blur-md shadow-2xl relative overflow-hidden group">
                            {/* Card glow effect */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#1D70B8]/20 to-transparent rounded-bl-full opacity-50 group-hover:opacity-80 transition-opacity pointer-events-none"></div>

                            <div className="relative flex items-start gap-4">
                                <div className="p-2.5 rounded-xl bg-white/10 text-[#00A8E8] shrink-0 mt-0.5 ring-1 ring-white/5 shadow-inner">
                                    <MapPin className="h-4 w-4" />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm font-bold text-white">Global Headquarters</p>
                                    <p className="text-sm text-slate-300 leading-snug">
                                        Gafarsa Guji
                                    </p>
                                </div>
                            </div>

                            <div className="relative flex items-center gap-4">
                                <div className="p-2.5 rounded-xl bg-white/10 text-[#00A8E8] shrink-0 ring-1 ring-white/5 shadow-inner">
                                    <Mail className="h-4 w-4" />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Institutional Inquiries</p>
                                    <a
                                        href="mailto:contact@schoolbrain.com"
                                        className="text-sm text-slate-200 hover:text-white hover:underline font-semibold transition-colors block"
                                    >
                                        contact@schoolbrain.com
                                    </a>
                                </div>
                            </div>

                            <div className="relative flex items-center gap-4">
                                <div className="p-2.5 rounded-xl bg-white/10 text-[#00A8E8] shrink-0 ring-1 ring-white/5 shadow-inner">
                                    <Phone className="h-4 w-4" />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Toll-Free SIS Hotline</p>
                                    <a
                                        href="tel:+1251911412529"
                                        className="text-sm text-slate-200 hover:text-white hover:underline font-semibold transition-colors block"
                                    >
                                        +1 (2519) 11-41-25-29
                                    </a>
                                </div>
                            </div>

                            <div className="relative flex items-center justify-between gap-2 text-xs text-slate-400 pt-5 border-t border-white/10">
                                <div className="flex items-center gap-2">
                                    <Clock className="h-4 w-4 text-slate-500 shrink-0" />
                                    <span className="font-medium tracking-wide">Mon – Fri: 8:00 AM – 6:00 PM EST</span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* ================= Bottom Sub-Footer ================= */}
                <div className="mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-slate-400">
                    <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-center sm:text-left">
                        <p className="font-semibold text-slate-300">
                            &copy; {currentYear} School Brain Systems Inc. All rights reserved.
                        </p>
                        <span className="hidden sm:inline text-slate-600">•</span>
                        <p className="text-xs font-medium text-slate-500">
                            Enterprise Operating System for Modern Education
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-semibold">
                        {[
                            { label: 'Privacy Policy', href: '/#' },
                            { label: 'Terms of Service', href: '/#' },


                        ].map((link, idx) => (
                            <Link
                                key={idx}
                                href={link.href}
                                className="hover:text-white transition-colors hover:underline"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Smooth Back-to-Top Button */}
                    <button
                        type="button"
                        onClick={scrollToTop}
                        aria-label="Back to top"
                        className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-300 shadow-lg shadow-black/5 hover:border-white/40 hover:text-white hover:bg-white/10 hover:-translate-y-1 transition-all cursor-pointer group"
                    >
                        <span>Top</span>
                        <ArrowUp className="h-4 w-4 text-slate-400 group-hover:text-white transition-colors" />
                    </button>
                </div>
            </div>
        </footer>
    );
}