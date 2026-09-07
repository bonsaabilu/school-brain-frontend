"use client";

import React from 'react';
import {
    GraduationCap,
    Calendar,
    Sparkles,
    Award,
    Clock,
    BookOpen,
    CheckCircle2
} from 'lucide-react';

interface StudentHeroBannerProps {
    studentName: string;
    studentCode: string;
    gradeLevel?: string;
    academicYear?: string;
    needsSupport?: boolean | null;
    gpa?: number | string;
}

export const StudentHeroBanner: React.FC<StudentHeroBannerProps> = ({
    studentName,
    studentCode,
    gradeLevel = "Class Section",
    academicYear = "Academic Year 2026 - 2027",
    needsSupport = false,
    gpa,
}) => {
    const todayFormatted = new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    }).format(new Date());

    return (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F2942] via-[#0F3B66] to-[#1D70B8] p-6 sm:p-8 text-white shadow-xl">
            {/* Ambient Background Accents */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-[#00A8E8]/20 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-1/3 -mb-16 w-60 h-60 rounded-full bg-[#E5A93C]/15 blur-2xl pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                {/* Left Side: Avatar & Details */}
                <div className="flex items-start sm:items-center gap-4 sm:gap-5">
                    <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md p-1 ring-2 ring-white/20 shadow-inner">
                        <div className="flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br from-[#1D70B8] to-[#00A8E8] text-white font-black text-xl sm:text-2xl shadow-sm">
                            {studentName
                                .split(' ')
                                .map((n) => n[0])
                                .join('')
                                .slice(0, 2)
                                .toUpperCase() || 'ST'}
                        </div>
                        <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-[#0F2942] text-white" title="Active Student">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-sky-200 backdrop-blur-md ring-1 ring-white/10">
                                <Sparkles className="h-3 w-3 text-[#E5A93C]" />
                                Student Portal
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#E5A93C]/20 px-2.5 py-0.5 text-[11px] font-extrabold text-[#E5A93C] ring-1 ring-[#E5A93C]/30">
                                ID: {studentCode}
                            </span>
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                            Welcome back, {studentName}!
                        </h1>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-200">
                            <div className="flex items-center gap-1.5">
                                <GraduationCap className="h-3.5 w-3.5 text-[#00A8E8]" />
                                <span>{gradeLevel}</span>
                            </div>
                            <span className="text-white/40">•</span>
                            <div className="flex items-center gap-1.5">
                                <BookOpen className="h-3.5 w-3.5 text-[#E5A93C]" />
                                <span>{academicYear}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side: Quick Date & Academic Status Card */}
                <div className="flex flex-row sm:flex-col lg:items-end justify-between sm:justify-start gap-2 pt-2 lg:pt-0 border-t border-white/10 lg:border-t-0">
                    <div className="flex items-center gap-2 text-xs font-semibold text-sky-100">
                        <Calendar className="h-4 w-4 text-[#00A8E8]" />
                        <span>{todayFormatted}</span>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur-md">
                        <Award className="h-4 w-4 text-[#E5A93C]" />
                        <span>
                            {needsSupport
                                ? "Academic Standing: Extra Tutoring Advised"
                                : typeof gpa === 'number' && gpa >= 3.5
                                ? "Academic Standing: Honors Trajectory"
                                : "Academic Standing: On Track"}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentHeroBanner;
