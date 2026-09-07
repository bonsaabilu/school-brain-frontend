"use client";

import React, { useEffect, useState } from 'react';
import {
    HeartHandshake,
    Users,
    GraduationCap,
    CalendarCheck,
    Bell,
    CheckCircle2,
    Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ParentDashboardPage() {
    const [parentName, setParentName] = useState('Parent Guardian');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            try {
                const storedUser = localStorage.getItem('user');
                if (storedUser) {
                    const user = JSON.parse(storedUser);
                    if (user.firstName) {
                        setParentName(`${user.firstName} ${user.lastName || ''}`.trim());
                    }
                }
            } catch (e) {
                console.error(e);
            }
        }
    }, []);

    return (
        <div className="space-y-6 pb-12">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F2942] via-[#0F3B66] to-[#1D70B8] p-6 sm:p-8 text-white shadow-xl">
                <div className="relative z-10 space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-sky-200">
                        <HeartHandshake className="h-3.5 w-3.5 text-[#E5A93C]" />
                        Parent &amp; Guardian Community Portal
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-black text-white">
                        Welcome, {parentName}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-200">
                        Stay connected with your student&apos;s academic progress, attendance sync, and teacher updates.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="text-xs font-bold uppercase text-slate-500">Linked Student</div>
                    <div className="text-xl font-black text-slate-900 mt-2">Alex Harrison</div>
                    <span className="text-xs text-slate-500 mt-1 block">Grade 11 • Roll: STU-849201</span>
                </div>
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="text-xs font-bold uppercase text-slate-500">Student GPA</div>
                    <div className="text-xl font-black text-emerald-600 mt-2">3.88 / 4.0</div>
                    <span className="text-xs text-emerald-600 font-semibold mt-1 block">Honors Standing</span>
                </div>
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="text-xs font-bold uppercase text-slate-500">Attendance Rate</div>
                    <div className="text-xl font-black text-[#1D70B8] mt-2">97.4%</div>
                    <span className="text-xs text-slate-500 mt-1 block">142 Days Present</span>
                </div>
            </div>
        </div>
    );
}
