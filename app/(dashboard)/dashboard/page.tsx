"use client";

import React, { useEffect, useState } from 'react';
import {
    Users,
    GraduationCap,
    School,
    BookOpen,
    TrendingUp,
    Sparkles,
    CalendarCheck,
    Layers,
    ShieldCheck
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboardPage() {
    const [adminName, setAdminName] = useState('School Administrator');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            try {
                const storedUser = localStorage.getItem('user');
                if (storedUser) {
                    const user = JSON.parse(storedUser);
                    const role = (user?.role || '').toUpperCase();
                    if (role === 'TEACHER') {
                        window.location.href = '/teacher-dashboard';
                        return;
                    }
                    if (role === 'STUDENT') {
                        window.location.href = '/student-dashboard';
                        return;
                    }
                    if (user.firstName) {
                        setAdminName(`${user.firstName} ${user.lastName || ''}`.trim());
                    }
                }
            } catch (e) {
                console.error(e);
            }
        }
    }, []);

    const navShortcuts = [
        { label: "Students Directory", count: "482 Active", href: "/students", icon: GraduationCap, color: "text-[#1D70B8] bg-sky-50" },
        { label: "Faculty & Teachers", count: "36 Staff", href: "/teachers", icon: Users, color: "text-emerald-700 bg-emerald-50" },
        { label: "Classes & Sections", count: "18 Sections", href: "/classes", icon: School, color: "text-indigo-700 bg-indigo-50" },
        { label: "Curriculum Subjects", count: "24 Courses", href: "/subjects", icon: BookOpen, color: "text-amber-700 bg-amber-50" },
    ];

    return (
        <div className="space-y-6 pb-12">
            {/* Hero Header */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F2942] via-[#0F3B66] to-[#1D70B8] p-6 sm:p-8 text-white shadow-xl">
                <div className="relative z-10 space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-sky-200">
                        <Sparkles className="h-3.5 w-3.5 text-[#E5A93C]" />
                        School Administration Dashboard
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-black text-white">
                        Welcome back, {adminName}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-200">
                        Campus overview, enrollment metrics, faculty assignments, and institutional management.
                    </p>
                </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-slate-500">Total Enrollment</span>
                        <GraduationCap className="h-5 w-5 text-[#1D70B8]" />
                    </div>
                    <div className="text-2xl font-black text-slate-900 mt-2">482 Students</div>
                    <span className="text-xs text-emerald-600 font-semibold mt-1 block">+12 this term</span>
                </div>

                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-slate-500">Faculty Members</span>
                        <Users className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div className="text-2xl font-black text-slate-900 mt-2">36 Teachers</div>
                    <span className="text-xs text-slate-500 mt-1 block">100% Assigned</span>
                </div>

                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-slate-500">Average Attendance</span>
                        <CalendarCheck className="h-5 w-5 text-sky-600" />
                    </div>
                    <div className="text-2xl font-black text-slate-900 mt-2">96.8%</div>
                    <span className="text-xs text-sky-600 font-semibold mt-1 block">Campus-wide sync</span>
                </div>

                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase text-slate-500">Active Classes</span>
                        <School className="h-5 w-5 text-amber-600" />
                    </div>
                    <div className="text-2xl font-black text-slate-900 mt-2">18 Sections</div>
                    <span className="text-xs text-slate-500 mt-1 block">Semester in progress</span>
                </div>
            </div>

            {/* Quick Management Navigation Grid */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <h2 className="text-base font-black text-slate-900 mb-4">Institutional Management Shortcuts</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {navShortcuts.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={idx}
                                href={item.href}
                                className="group rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 transition-all hover:bg-white hover:border-[#1D70B8]/40 hover:shadow-sm"
                            >
                                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color} mb-3 transition-transform group-hover:scale-105`}>
                                    <Icon className="h-5 w-5" />
                                </div>
                                <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#1D70B8] transition-colors">
                                    {item.label}
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">{item.count}</p>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
