"use client";

import React from 'react';
import {
    School,
    BookOpen,
    Users,
    Award,
    CalendarCheck,
    CheckCircle2,
} from 'lucide-react';

interface TeacherStatCardsProps {
    assignedClassesCount: number;
    assignedSubjectsCount: number;
    enrolledStudentsCount: number;
    evaluationsCount: number;
}

export const TeacherStatCards: React.FC<TeacherStatCardsProps> = ({
    assignedClassesCount = 0,
    assignedSubjectsCount = 0,
    enrolledStudentsCount = 0,
    evaluationsCount = 0,
}) => {
    const stats = [
        {
            title: "Assigned Classes",
            value: `${assignedClassesCount} Division${assignedClassesCount === 1 ? '' : 's'}`,
            subtext: assignedClassesCount > 0 ? "Active semester cohorts" : "Awaiting class allocation",
            icon: School,
            badge: assignedClassesCount > 0 ? "Active" : "Unassigned",
            badgeColor: assignedClassesCount > 0 ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/30" : "bg-slate-800 text-slate-400 border-slate-700",
            iconBg: "bg-emerald-500/10 text-emerald-400",
        },
        {
            title: "Curriculum Subjects",
            value: `${assignedSubjectsCount} Subject${assignedSubjectsCount === 1 ? '' : 's'}`,
            subtext: assignedSubjectsCount > 0 ? "Courses instructed" : "Pending course syllabus",
            icon: BookOpen,
            badge: assignedSubjectsCount > 0 ? "Teaching" : "Pending",
            badgeColor: assignedSubjectsCount > 0 ? "bg-sky-950/60 text-sky-300 border-sky-500/30" : "bg-slate-800 text-slate-400 border-slate-700",
            iconBg: "bg-sky-500/10 text-sky-400",
        },
        {
            title: "Enrolled Students",
            value: `${enrolledStudentsCount} Student${enrolledStudentsCount === 1 ? '' : 's'}`,
            subtext: "Across assigned divisions",
            icon: Users,
            badge: enrolledStudentsCount > 0 ? "Enrolled" : "No Roster",
            badgeColor: "bg-indigo-950/60 text-indigo-300 border-indigo-500/30",
            iconBg: "bg-indigo-500/10 text-indigo-400",
        },
        {
            title: "Grade Evaluations",
            value: `${evaluationsCount} Recorded`,
            subtext: "Term marks & assessments",
            icon: Award,
            badge: evaluationsCount > 0 ? "Active" : "New Term",
            badgeColor: "bg-amber-950/60 text-amber-300 border-amber-500/30",
            iconBg: "bg-amber-500/10 text-amber-400",
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {stats.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                    <div
                        key={idx}
                        className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 p-4 sm:p-5 shadow-lg backdrop-blur-xl hover:border-slate-700 transition-all duration-200"
                    >
                        {/* Top Accent Line */}
                        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] opacity-80" />

                        <div className="flex items-start justify-between gap-2.5">
                            <div className="min-w-0 flex-1 space-y-1">
                                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400 block truncate">
                                    {stat.title}
                                </span>
                                <div className="text-base sm:text-lg font-bold tracking-tight text-white truncate whitespace-nowrap">
                                    {stat.value}
                                </div>
                            </div>

                            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${stat.iconBg} ring-1 ring-white/10 transition-transform group-hover:scale-105`}>
                                <Icon className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2.5 text-[11px] gap-2">
                            <span className="text-[11px] text-slate-400 truncate max-w-[140px]">
                                {stat.subtext}
                            </span>
                            <span className={`shrink-0 inline-flex items-center rounded-lg border px-2 py-0.5 text-[10px] font-bold ${stat.badgeColor}`}>
                                {stat.badge}
                            </span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default TeacherStatCards;
