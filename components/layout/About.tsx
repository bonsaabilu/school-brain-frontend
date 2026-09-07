import React from "react";
import {
    GraduationCap,
    Users,
    BookOpen,
    UserCheck,
} from "lucide-react";

const stats = [
    {
        icon: GraduationCap,
        iconBg: "bg-blue-50 text-blue-600",
        badge: "+12%",
        isPositive: true,
        label: "TOTAL STUDENTS",
        value: "1,248",
    },
    {
        icon: Users,
        iconBg: "bg-emerald-50 text-emerald-600",
        badge: "+2%",
        isPositive: true,
        label: "ACTIVE TEACHERS",
        value: "84",
    },
    {
        icon: BookOpen,
        iconBg: "bg-amber-50 text-amber-600",
        badge: "-3%",
        isPositive: false,
        label: "CLASSES RUNNING",
        value: "42",
    },
    {
        icon: UserCheck,
        iconBg: "bg-blue-50 text-blue-600",
        badge: "+0.5%",
        isPositive: true,
        label: "ATTENDANCE RATE",
        value: "94.2%",
    },
];

export default function About() {
    return (
        <section id="about" className="w-full bg-white py-14 sm:py-20 scroll-mt-20 border-t border-slate-100">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="mx-auto max-w-3xl text-center mb-10 sm:mb-12">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D70B8]/10 px-3.5 py-1 text-xs font-bold text-[#0F3B66]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#E5A93C]" />
                        Platform Overview
                    </span>

                    <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                        Everything our system achieves,{' '}
                        <span className="bg-gradient-to-r from-[#0F3B66] via-[#1D70B8] to-[#E5A93C] bg-clip-text text-transparent">
                            at a glance
                        </span>
                    </h2>

                    <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
                        Live institutional visibility across student enrollments, faculty allocation, running classes, and campus-wide attendance.
                    </p>
                </div>

                {/* 4 Metric Cards */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {stats.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.label}
                                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-xs transition hover:shadow-md"
                            >
                                {/* Top Row: Icon & Percentage Badge */}
                                <div className="flex items-center justify-between">
                                    <div
                                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.iconBg}`}
                                    >
                                        <Icon className="h-6 w-6" />
                                    </div>

                                    <span
                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${item.isPositive
                                                ? "bg-emerald-50 text-emerald-600"
                                                : "bg-red-50 text-red-500"
                                            }`}
                                    >
                                        {item.isPositive ? "↗" : "↘"} {item.badge}
                                    </span>
                                </div>

                                {/* Bottom Row: Metric Label & Big Value */}
                                <div className="mt-5">
                                    <p className="text-xs font-semibold tracking-wider text-gray-500">
                                        {item.label}
                                    </p>
                                    <p className="mt-2 text-3xl font-bold text-gray-900">
                                        {item.value}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
