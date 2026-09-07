"use client";

import React from 'react';
import {
    CalendarCheck,
    CheckCircle2,
    Clock,
    AlertCircle,
    XCircle,
    Flame
} from 'lucide-react';

export const StudentAttendanceChart: React.FC = () => {
    // Recent 10 school days attendance logs
    const recentDays = [
        { date: "Fri, Sep 5", status: "PRESENT", label: "Present" },
        { date: "Thu, Sep 4", status: "PRESENT", label: "Present" },
        { date: "Wed, Sep 3", status: "PRESENT", label: "Present" },
        { date: "Tue, Sep 2", status: "LATE", label: "Late (10m)" },
        { date: "Mon, Sep 1", status: "PRESENT", label: "Present" },
        { date: "Fri, Aug 29", status: "PRESENT", label: "Present" },
        { date: "Thu, Aug 28", status: "EXCUSED", label: "Excused" },
        { date: "Wed, Aug 27", status: "PRESENT", label: "Present" },
        { date: "Tue, Aug 26", status: "PRESENT", label: "Present" },
        { date: "Mon, Aug 25", status: "PRESENT", label: "Present" },
    ];

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PRESENT':
                return {
                    icon: CheckCircle2,
                    color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
                    dot: 'bg-emerald-500',
                };
            case 'LATE':
                return {
                    icon: Clock,
                    color: 'text-amber-700 bg-amber-50 border-amber-200',
                    dot: 'bg-amber-500',
                };
            case 'EXCUSED':
                return {
                    icon: AlertCircle,
                    color: 'text-sky-700 bg-sky-50 border-sky-200',
                    dot: 'bg-sky-500',
                };
            default:
                return {
                    icon: XCircle,
                    color: 'text-rose-700 bg-rose-50 border-rose-200',
                    dot: 'bg-rose-500',
                };
        }
    };

    return (
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            {/* Card Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
                <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                        <CalendarCheck className="h-5 w-5 text-[#1D70B8]" />
                        <h2 className="text-lg font-black tracking-tight text-slate-900">
                            Attendance Streak &amp; Log
                        </h2>
                    </div>
                    <p className="text-xs text-slate-500">
                        Daily classroom attendance records and participation sync
                    </p>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-50 border border-amber-200/80 px-3 py-1.5 text-xs font-bold text-amber-900">
                    <Flame className="h-4 w-4 text-amber-600" />
                    <span>24 Days Streak</span>
                </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-3.5 text-center">
                <div>
                    <div className="text-lg font-black text-emerald-600">142</div>
                    <div className="text-[11px] font-bold text-slate-500">Present (97%)</div>
                </div>
                <div className="border-x border-slate-200/70">
                    <div className="text-lg font-black text-sky-600">4</div>
                    <div className="text-[11px] font-bold text-slate-500">Excused (2.5%)</div>
                </div>
                <div>
                    <div className="text-lg font-black text-amber-600">1</div>
                    <div className="text-[11px] font-bold text-slate-500">Tardy / Late</div>
                </div>
            </div>

            {/* Recent Daily Timeline */}
            <div className="mt-5 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Recent Daily Check-ins
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {recentDays.slice(0, 5).map((day, idx) => {
                        const style = getStatusBadge(day.status);
                        const Icon = style.icon;
                        return (
                            <div
                                key={idx}
                                className={`flex flex-col items-center justify-center p-2.5 rounded-2xl border text-center ${style.color}`}
                            >
                                <span className="text-[11px] font-bold text-slate-700">{day.date}</span>
                                <div className="mt-1 flex items-center gap-1">
                                    <Icon className="h-3.5 w-3.5" />
                                    <span className="text-[11px] font-black">{day.label}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default StudentAttendanceChart;
