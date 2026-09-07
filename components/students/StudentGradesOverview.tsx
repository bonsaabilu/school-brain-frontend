"use client";

import React from 'react';
import {
    GraduationCap,
    TrendingUp,
    CheckCircle2,
    BookOpen,
    ArrowUpRight
} from 'lucide-react';

interface SubjectGrade {
    code: string;
    name: string;
    credits: number;
    score: number;
    letterGrade: string;
    teacher: string;
    trend: string;
    isPositiveTrend: boolean;
}

export const StudentGradesOverview: React.FC = () => {
    const grades: SubjectGrade[] = [
        {
            code: "MATH-301",
            name: "AP Calculus BC",
            credits: 4,
            score: 96,
            letterGrade: "A+",
            teacher: "Dr. Evelyn Vance",
            trend: "+3.2%",
            isPositiveTrend: true,
        },
        {
            code: "PHYS-202",
            name: "Advanced Physics & Mechanics",
            credits: 4,
            score: 92,
            letterGrade: "A",
            teacher: "Prof. Arthur Pendelton",
            trend: "+1.5%",
            isPositiveTrend: true,
        },
        {
            code: "CS-105",
            name: "Data Structures & AI Foundations",
            credits: 3,
            score: 98,
            letterGrade: "A+",
            teacher: "Ms. Elena Rostova",
            trend: "+4.0%",
            isPositiveTrend: true,
        },
        {
            code: "CHEM-201",
            name: "Organic Chemistry",
            credits: 3,
            score: 89,
            letterGrade: "B+",
            teacher: "Dr. Sarah Jenkins",
            trend: "+0.8%",
            isPositiveTrend: true,
        },
        {
            code: "ENG-401",
            name: "World Literature & Composition",
            credits: 2,
            score: 94,
            letterGrade: "A",
            teacher: "Mr. Gregory House",
            trend: "+2.1%",
            isPositiveTrend: true,
        },
        {
            code: "HIST-102",
            name: "Contemporary World History",
            credits: 2,
            score: 91,
            letterGrade: "A-",
            teacher: "Mr. Marcus Bell",
            trend: "-0.5%",
            isPositiveTrend: false,
        },
    ];

    const getGradeColor = (letter: string) => {
        if (letter.startsWith('A')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        if (letter.startsWith('B')) return 'bg-sky-50 text-[#1D70B8] border-sky-200';
        if (letter.startsWith('C')) return 'bg-amber-50 text-amber-700 border-amber-200';
        return 'bg-rose-50 text-rose-700 border-rose-200';
    };

    const getProgressColor = (score: number) => {
        if (score >= 93) return 'bg-emerald-500';
        if (score >= 85) return 'bg-[#1D70B8]';
        if (score >= 75) return 'bg-[#E5A93C]';
        return 'bg-rose-500';
    };

    return (
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            {/* Card Header */}
            <div className="flex items-center justify-between pb-5 border-b border-slate-100">
                <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                        <GraduationCap className="h-5 w-5 text-[#1D70B8]" />
                        <h2 className="text-lg font-black tracking-tight text-slate-900">
                            Subject Performance &amp; Grades
                        </h2>
                    </div>
                    <p className="text-xs text-slate-500">
                        Current semester assessment scores and GPA weighting
                    </p>
                </div>

                <span className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
                    <span>Term: Fall 2025</span>
                </span>
            </div>

            {/* Grades Grid / List */}
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {grades.map((item, idx) => (
                    <div
                        key={idx}
                        className="group relative rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 transition-all hover:border-slate-300 hover:bg-white hover:shadow-sm"
                    >
                        <div className="flex items-start justify-between gap-2 mb-2">
                            <div>
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                    {item.code} • {item.credits} Credits
                                </span>
                                <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#1D70B8] transition-colors line-clamp-1">
                                    {item.name}
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">{item.teacher}</p>
                            </div>

                            <div className="text-right shrink-0">
                                <span className={`inline-flex items-center justify-center h-8 w-10 rounded-xl border text-xs font-black shadow-2xs ${getGradeColor(item.letterGrade)}`}>
                                    {item.letterGrade}
                                </span>
                                <div className="text-xs font-black text-slate-800 mt-1">
                                    {item.score}%
                                </div>
                            </div>
                        </div>

                        {/* Progress Bar & Trend */}
                        <div className="mt-3 space-y-1.5">
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ${getProgressColor(item.score)}`}
                                    style={{ width: `${item.score}%` }}
                                />
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-slate-400">
                                <span>Class Avg: 84%</span>
                                <span className={item.isPositiveTrend ? 'text-emerald-600 font-semibold' : 'text-slate-500'}>
                                    {item.trend} vs Midterm
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default StudentGradesOverview;
