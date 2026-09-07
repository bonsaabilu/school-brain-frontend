"use client";

import React from 'react';
import {
    Bell,
    FileText,
    Calendar,
    CheckCircle2,
    Pin,
    Clock,
    BookOpen
} from 'lucide-react';

interface StudentAnnouncementsAndDeadlinesProps {
    enrolledSubjects?: Array<{
        id: string;
        subject?: {
            name: string;
            code: string;
        };
        teacher?: {
            firstName?: string;
            lastName?: string;
        };
    }>;
}

export const StudentAnnouncementsAndDeadlines: React.FC<StudentAnnouncementsAndDeadlinesProps> = ({
    enrolledSubjects = []
}) => {
    // Generate contextual academic deadlines based on real subjects
    const upcomingDeadlines = enrolledSubjects.length > 0
        ? enrolledSubjects.slice(0, 3).map((cs, idx) => ({
            title: `${cs.subject?.name || 'Curriculum'} Term Assessment`,
            subject: cs.subject?.name || 'Class Subject',
            code: cs.subject?.code || `SUB-${100 + idx}`,
            dueDate: idx === 0 ? "Upcoming Friday, 11:59 PM" : idx === 1 ? "In 1 Week" : "End of Term",
            priority: idx === 0 ? "HIGH" : "NORMAL",
            type: idx === 0 ? "Assessment" : "Quiz",
        }))
        : [
            {
                title: "Midterm Curriculum Review",
                subject: "Academic Department",
                code: "ACAD-101",
                dueDate: "Upcoming Term",
                priority: "NORMAL",
                type: "Review",
            }
        ];

    const announcements = [
        {
            author: "Institutional Administration",
            title: "Academic Term Schedule & Lecture Timetables Released",
            date: "Active Semester",
            pinned: true,
            content: "Class section rosters, instructors, and lecture schedules have been synchronized with your student portal. Please check your assigned subjects.",
        },
        {
            author: "Faculty Committee",
            title: "Digital Attendance & Evaluation Tracking",
            date: "System Notice",
            pinned: false,
            content: "Faculty members submit classroom presence and evaluation grades directly to School Brain. Stay on top of your attendance rate.",
        },
    ];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Upcoming Deadlines */}
            <div className="overflow-hidden rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 p-6 shadow-xl backdrop-blur-xl flex flex-col justify-between">
                <div>
                    <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                        <div className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-sky-400" />
                            <h2 className="text-base font-black tracking-tight text-white">
                                Upcoming Deadlines &amp; Tasks
                            </h2>
                        </div>
                        <span className="inline-flex items-center rounded-lg bg-amber-950/50 px-2 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-800/40">
                            {upcomingDeadlines.length} Active
                        </span>
                    </div>

                    <div className="mt-4 space-y-3">
                        {upcomingDeadlines.map((task, idx) => (
                            <div
                                key={idx}
                                className="group relative rounded-2xl border border-slate-800/80 bg-slate-900/60 p-3.5 transition-all hover:border-slate-700 hover:bg-slate-800/40"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-400 font-mono">
                                                {task.code}
                                            </span>
                                            {task.priority === 'HIGH' && (
                                                <span className="inline-flex items-center rounded-md bg-rose-950/60 px-1.5 py-0.5 text-[10px] font-bold text-rose-300 border border-rose-800/50">
                                                    Priority
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-sky-300 transition-colors">
                                            {task.title}
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400 whitespace-nowrap">
                                        <Clock className="h-3 w-3 text-slate-500" />
                                        <span>{task.dueDate}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* School Announcements */}
            <div className="overflow-hidden rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 p-6 shadow-xl backdrop-blur-xl flex flex-col justify-between">
                <div>
                    <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                        <div className="flex items-center gap-2">
                            <Bell className="h-5 w-5 text-[#E5A93C]" />
                            <h2 className="text-base font-black tracking-tight text-white">
                                Campus Notices &amp; Bulletins
                            </h2>
                        </div>
                        <span className="text-xs font-semibold text-slate-400">Live Feed</span>
                    </div>

                    <div className="mt-4 space-y-3">
                        {announcements.map((item, idx) => (
                            <div
                                key={idx}
                                className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-3.5 space-y-1.5 transition-all hover:border-slate-700 hover:bg-slate-800/40"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5">
                                        {item.pinned && <Pin className="h-3 w-3 text-[#E5A93C] shrink-0" />}
                                        <span className="text-xs font-bold text-white line-clamp-1">
                                            {item.title}
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-medium text-slate-500 whitespace-nowrap shrink-0 font-mono">
                                        {item.date}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                                    {item.content}
                                </p>
                                <div className="text-[11px] font-semibold text-sky-400">
                                    — {item.author}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentAnnouncementsAndDeadlines;
