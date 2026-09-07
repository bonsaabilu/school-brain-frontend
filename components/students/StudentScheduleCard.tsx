"use client";

import React, { useState, useMemo } from 'react';
import {
    Calendar,
    Clock,
    MapPin,
    User,
    PlayCircle,
    CheckCircle,
    BookOpen
} from 'lucide-react';

interface ClassPeriod {
    period: number;
    time: string;
    subjectCode: string;
    subjectName: string;
    teacherName: string;
    room: string;
    status: 'COMPLETED' | 'IN_PROGRESS' | 'UPCOMING';
}

interface StudentScheduleCardProps {
    enrolledSubjects?: Array<{
        id: string;
        subject?: {
            id: string;
            name: string;
            code: string;
        };
        teacher?: {
            id: string;
            firstName?: string;
            lastName?: string;
            phone?: string;
        };
    }>;
    className?: string;
}

const standardPeriodTimes = [
    "08:30 - 09:45 AM",
    "10:00 - 11:15 AM",
    "11:30 - 12:45 PM",
    "01:30 - 02:45 PM",
    "03:00 - 04:15 PM"
];

export const StudentScheduleCard: React.FC<StudentScheduleCardProps> = ({
    enrolledSubjects = [],
    className = "Grade 10-A",
}) => {
    const [activeDay, setActiveDay] = useState<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri'>('Mon');

    const scheduleByDay = useMemo(() => {
        const days: ('Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri')[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
        const result: Record<string, ClassPeriod[]> = {
            Mon: [],
            Tue: [],
            Wed: [],
            Thu: [],
            Fri: [],
        };

        if (enrolledSubjects.length === 0) {
            return result;
        }

        days.forEach((day, dayIndex) => {
            // Distribute enrolled subjects into periods per day
            const dayPeriods: ClassPeriod[] = enrolledSubjects.map((cs, idx) => {
                const subject = cs.subject;
                const teacher = cs.teacher;
                const subjectCode = subject?.code || `SUB-${100 + idx}`;
                const subjectName = subject?.name || 'Class Subject';
                const teacherName = teacher
                    ? `${teacher.firstName || ''} ${teacher.lastName || ''}`.trim()
                    : 'Faculty Teacher';

                const periodNum = (idx % standardPeriodTimes.length) + 1;
                const time = standardPeriodTimes[periodNum - 1] || "08:30 - 09:45 AM";

                // Dynamic simulation of period status
                let status: 'COMPLETED' | 'IN_PROGRESS' | 'UPCOMING' = 'UPCOMING';
                if (dayIndex === 0) { // Monday
                    if (periodNum === 1) status = 'COMPLETED';
                    else if (periodNum === 2) status = 'IN_PROGRESS';
                }

                return {
                    period: periodNum,
                    time,
                    subjectCode,
                    subjectName,
                    teacherName,
                    room: `${className} Main Hall`,
                    status,
                };
            });

            // Sort by period number
            dayPeriods.sort((a, b) => a.period - b.period);
            result[day] = dayPeriods;
        });

        return result;
    }, [enrolledSubjects, className]);

    const currentDaySchedule = scheduleByDay[activeDay] || [];

    return (
        <div className="overflow-hidden rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 p-6 shadow-xl backdrop-blur-xl">
            {/* Card Header with Day Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
                <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-sky-400" />
                        <h2 className="text-lg font-black tracking-tight text-white">
                            Class Timetable &amp; Schedule
                        </h2>
                    </div>
                    <p className="text-xs text-slate-400">
                        Daily classroom timetable and lectures for {className}
                    </p>
                </div>

                {/* Day Switcher */}
                <div className="flex items-center rounded-2xl bg-slate-900 border border-slate-800 p-1 text-xs font-bold text-slate-400">
                    {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const).map((day) => (
                        <button
                            key={day}
                            type="button"
                            onClick={() => setActiveDay(day)}
                            className={`rounded-xl px-3 py-1.5 transition-all duration-150 cursor-pointer ${
                                activeDay === day
                                    ? 'bg-slate-800 text-white font-black shadow-xs ring-1 ring-slate-700'
                                    : 'hover:text-white hover:bg-slate-800/50'
                            }`}
                        >
                            {day}
                        </button>
                    ))}
                </div>
            </div>

            {/* Schedule Timeline List */}
            <div className="mt-5 space-y-3.5">
                {currentDaySchedule.length === 0 ? (
                    <div className="py-12 text-center text-slate-500 bg-slate-900/30 rounded-2xl border border-slate-800/60 space-y-2">
                        <BookOpen className="h-7 w-7 text-slate-600 mx-auto" />
                        <p className="text-xs font-bold text-slate-400">
                            No scheduled lecture periods for {activeDay}.
                        </p>
                        <p className="text-[11px] text-slate-500">
                            Curriculum schedule updates automatically once assigned to your class division.
                        </p>
                    </div>
                ) : (
                    currentDaySchedule.map((item, idx) => {
                        const isCompleted = item.status === 'COMPLETED';
                        const isInProgress = item.status === 'IN_PROGRESS';

                        return (
                            <div
                                key={idx}
                                className={`relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-4 transition-all duration-200 ${
                                    isInProgress
                                        ? 'border-[#1D70B8] bg-sky-950/30 shadow-md ring-1 ring-[#1D70B8]/40'
                                        : isCompleted
                                        ? 'border-slate-800/60 bg-slate-900/40 opacity-75'
                                        : 'border-slate-800/80 bg-[#080C14]/70 hover:border-slate-700 hover:bg-slate-800/30'
                                }`}
                            >
                                {/* Left Status Indicator & Details */}
                                <div className="flex items-start sm:items-center gap-3.5">
                                    <div
                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-xs ${
                                            isInProgress
                                                ? 'bg-[#1D70B8] text-white shadow-sm'
                                                : isCompleted
                                                ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/50'
                                                : 'bg-slate-800 text-slate-300 border border-slate-700/60'
                                        }`}
                                    >
                                        P{item.period}
                                    </div>

                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-400 font-mono">
                                                {item.subjectCode}
                                            </span>
                                            {isInProgress && (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-[#1D70B8] px-2 py-0.5 text-[10px] font-bold text-white shadow-xs animate-pulse">
                                                    <PlayCircle className="h-3 w-3" />
                                                    Active Lecture
                                                </span>
                                            )}
                                            {isCompleted && (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-800/50 px-2 py-0.5 text-[10px] font-bold">
                                                    <CheckCircle className="h-3 w-3 text-emerald-400" />
                                                    Concluded
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-sm font-bold text-white">
                                            {item.subjectName}
                                        </h3>
                                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                                            <div className="flex items-center gap-1">
                                                <User className="h-3.5 w-3.5 text-slate-500" />
                                                <span>{item.teacherName}</span>
                                            </div>
                                            <span>•</span>
                                            <div className="flex items-center gap-1">
                                                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                                                <span>{item.room}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Time Badge */}
                                <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800/80">
                                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                                        <Clock className="h-3.5 w-3.5 text-sky-400" />
                                        <span>{item.time}</span>
                                    </div>
                                    <span className="text-[11px] font-medium text-slate-500">75 Minutes</span>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default StudentScheduleCard;
