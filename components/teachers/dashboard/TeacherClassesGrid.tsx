"use client";

import React from 'react';
import {
    BookOpen,
    Users,
    CalendarCheck,
    Award,
    School,
    ChevronRight,
    Sparkles,
} from 'lucide-react';
import { TeacherDashboardTab } from './TeacherPortalSidebar';

export interface AssignedClassSubject {
    id: string;
    classId: string;
    subjectId: string;
    teacherId?: string | null;
    class?: {
        id: string;
        name: string;
        academicYear?: string;
        enrollments?: Array<{
            id: string;
            studentId: string;
            student: {
                id: string;
                studentCode: string;
                firstName: string;
                lastName: string;
                gender?: string | null;
                phoneNumber?: string | null;
                needsSupport?: boolean;
                riskScore?: number | null;
            };
        }>;
    };
    subject?: {
        id: string;
        name: string;
        code: string;
    };
}

export interface HomeroomClass {
    id: string;
    name: string;
    academicYear?: string;
    enrollments?: Array<{
        id: string;
        student: {
            id: string;
            studentCode: string;
            firstName: string;
            lastName: string;
            needsSupport?: boolean;
        };
    }>;
    classSubjects?: Array<{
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

interface TeacherClassesGridProps {
    classSubjects: AssignedClassSubject[];
    homeroomClasses?: HomeroomClass[];
    onNavigateTab: (tab: TeacherDashboardTab, selectedClassSubjectId?: string) => void;
}

export const TeacherClassesGrid: React.FC<TeacherClassesGridProps> = ({
    classSubjects = [],
    homeroomClasses = [],
    onNavigateTab,
}) => {
    return (
        <div className="space-y-6">
            {/* Homeroom Lead Notice if applicable */}
            {homeroomClasses.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <School className="h-4 w-4 text-[#1D70B8]" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Homeroom Faculty Lead
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {homeroomClasses.map((hc) => {
                            const studentCount = hc.enrollments?.length || 0;
                            const subjectsCount = hc.classSubjects?.length || 0;

                            return (
                                <div
                                    key={hc.id}
                                    className="rounded-2xl border border-sky-500/30 bg-gradient-to-br from-sky-950/20 via-[#0B0F17] to-[#0B0F17] p-5 shadow-lg flex flex-col justify-between space-y-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/30 font-black text-sm">
                                                <School className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-black text-white">
                                                    {hc.name}
                                                </h3>
                                                <p className="text-[11px] text-slate-400">
                                                    Homeroom Cohort &bull; {hc.academicYear || '2026-2027'}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="rounded-full bg-sky-500/20 border border-sky-500/40 text-sky-300 px-2.5 py-0.5 text-[10px] font-black uppercase">
                                            Lead Advisor
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs text-slate-400">
                                        <span>{studentCount} Enrolled Students</span>
                                        <span>{subjectsCount} Curriculum Subjects</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Assigned Teaching Courses & Sections */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-sky-400" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Assigned Curriculum Teaching Sections
                        </span>
                    </div>

                    <span className="text-xs font-bold text-sky-400">
                        {classSubjects.length} Active Assignment{classSubjects.length === 1 ? '' : 's'}
                    </span>
                </div>

                {classSubjects.length === 0 ? (
                    <div className="py-12 text-center rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 p-6 space-y-2">
                        <BookOpen className="h-8 w-8 text-slate-600 mx-auto" />
                        <p className="text-xs font-bold text-slate-300">
                            No class subjects assigned to your faculty profile yet.
                        </p>
                        <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                            The school administration will assign your lecture classes and curriculum courses.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {classSubjects.map((cs) => {
                            const className = cs.class?.name || 'Class Section';
                            const academicYear = cs.class?.academicYear || '2026-2027';
                            const subjectName = cs.subject?.name || 'Curriculum Subject';
                            const subjectCode = cs.subject?.code || 'SUB-100';
                            const studentCount = cs.class?.enrollments?.length || 0;

                            return (
                                <div
                                    key={cs.id}
                                    className="group rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 p-5 shadow-lg backdrop-blur-xl hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white font-black text-xs ring-1 ring-white/10 shadow-sm">
                                                    <BookOpen className="h-4 w-4 text-sky-300" />
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-bold text-white group-hover:text-sky-300 transition-colors">
                                                        {subjectName}
                                                    </h3>
                                                    <div className="flex items-center gap-1.5 mt-0.5">
                                                        <span className="font-mono text-[10px] font-bold text-sky-400 bg-sky-950/60 px-1.5 py-0.5 rounded border border-sky-800/40">
                                                            {subjectCode}
                                                        </span>
                                                        <span className="text-[11px] text-slate-400">
                                                            {className}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-2 py-0.5 text-[10px] font-bold whitespace-nowrap">
                                                Active
                                            </span>
                                        </div>

                                        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                                            <span className="flex items-center gap-1">
                                                <Users className="h-3.5 w-3.5 text-slate-500" />
                                                <span>{studentCount} Students</span>
                                            </span>
                                            <span className="font-mono text-[11px] text-slate-500">
                                                {academicYear}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => onNavigateTab('ATTENDANCE', cs.id)}
                                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 text-xs font-bold text-sky-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                                        >
                                            <CalendarCheck className="h-3.5 w-3.5 text-sky-400" />
                                            <span>Attendance</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => onNavigateTab('GRADES', cs.id)}
                                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-3 py-2 text-xs font-bold text-white shadow-sm hover:opacity-90 transition-all cursor-pointer"
                                        >
                                            <Award className="h-3.5 w-3.5" />
                                            <span>Grades</span>
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TeacherClassesGrid;
