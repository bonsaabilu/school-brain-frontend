"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
    GraduationCap,
    Sparkles,
    AlertTriangle,
    CheckCircle2,
    Search,
    RefreshCw,
    UserPlus,
    Loader2,
    Calendar,
    Activity,
    ShieldAlert,
    Trash2,
    Filter,
    Users,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    TrendingUp,
    ShieldCheck,
    HelpCircle,
    Layers,
    BookOpen,
    Plus
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';

export interface StudentRecord {
    id: string;
    studentCode: string;
    firstName: string;
    lastName: string;
    gender?: string | null;
    phoneNumber?: string | null;
    needsSupport?: boolean | null;
    riskScore?: number | null;
    dateOfBirth?: string | null;
    user?: {
        id: string;
        email: string;
        isActive: boolean;
        createdAt: string;
    } | null;
    attendances?: Array<{
        id: string;
        status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
        date: string;
    }>;
    enrollments?: Array<{
        id: string;
        classId?: string;
        class?: {
            id: string;
            name: string;
            academicYear?: string;
            classSubjects?: Array<{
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
                };
            }>;
        };
    }>;
}

interface StudentsRosterTableProps {
    initialSearch?: string;
}

export const StudentsRosterTable: React.FC<StudentsRosterTableProps> = ({
    initialSearch = '',
}) => {
    const [students, setStudents] = useState<StudentRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState(initialSearch);
    const [filterStatus, setFilterStatus] = useState<'ALL' | 'NEEDS_SUPPORT' | 'ON_TRACK'>('ALL');
    const [evaluatingId, setEvaluatingId] = useState<string | null>(null);
    const [aiSyncing, setAiSyncing] = useState(false);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Automated AI batch synchronization with backend and Python AI service
    const handleSyncAllAI = async (showToast = true) => {
        try {
            setAiSyncing(true);
            if (showToast) {
                toast('Connecting to AI service for real-time risk assessment...', { icon: '🤖' });
            }
            const res = await fetchApi('/ai/evaluate-all', {
                method: 'POST',
            });

            if (res?.students && Array.isArray(res.students)) {
                setStudents((prev) =>
                    prev.map((s) => {
                        const evalMatch = res.students.find((e: any) => e.studentId === s.id);
                        if (evalMatch) {
                            return {
                                ...s,
                                needsSupport: evalMatch.needs_support,
                                riskScore: evalMatch.risk_probability,
                            };
                        }
                        return s;
                    })
                );
            }

            if (showToast) {
                toast.success('Live AI Risk predictions updated successfully!', { icon: '✨' });
            }
        } catch (err: any) {
            console.error('Failed to sync AI evaluations', err);
            if (showToast) {
                toast.error('AI service sync failed. Check AI connection.');
            }
        } finally {
            setAiSyncing(false);
        }
    };

    const loadStudents = async () => {
        try {
            setLoading(true);
            const data = await fetchApi('/students');
            const studentList: StudentRecord[] = Array.isArray(data) ? data : [];
            setStudents(studentList);

            // Automatically trigger background AI evaluation if any student lacks assessment
            const hasPending = studentList.some(
                (s) => s.needsSupport === null || s.riskScore === null || s.riskScore === undefined
            );
            if (hasPending && studentList.length > 0) {
                handleSyncAllAI(false);
            }
        } catch (err: any) {
            console.error('Failed to load students', err);
            toast.error(err.message || 'Failed to load students roster');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStudents();
    }, []);

    // Helper to calculate individual student attendance rate
    const getStudentAttendance = (attendances?: StudentRecord['attendances']) => {
        if (!attendances || attendances.length === 0) {
            return { percentage: null, badge: <span className="text-slate-500 font-medium">N/A</span> };
        }
        const presentCount = attendances.filter((a) => a.status === 'PRESENT' || a.status === 'LATE').length;
        const percentage = Math.round((presentCount / attendances.length) * 100);

        let colorClass = 'text-emerald-300 bg-emerald-500/15 ring-emerald-500/30';
        if (percentage < 75) colorClass = 'text-rose-300 bg-rose-500/15 ring-rose-500/30';
        else if (percentage < 90) colorClass = 'text-amber-300 bg-amber-500/15 ring-amber-500/30';

        return {
            percentage,
            badge: (
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-black ring-1 shadow-2xs ${colorClass}`}>
                    {percentage}%
                </span>
            ),
        };
    };

    // Calculate Summary Stats
    const totalStudents = students.length;
    const needsSupportCount = students.filter((s) => s.needsSupport === true).length;
    const onTrackCount = students.filter((s) => s.needsSupport === false).length;
    const pendingAiCount = students.filter((s) => s.needsSupport === null || s.needsSupport === undefined).length;

    // Average attendance rate across all students with attendance data
    const averageAttendance = useMemo(() => {
        let totalRates = 0;
        let counted = 0;
        students.forEach((s) => {
            const att = getStudentAttendance(s.attendances);
            if (att.percentage !== null) {
                totalRates += att.percentage;
                counted++;
            }
        });
        return counted > 0 ? Math.round(totalRates / counted) : 95;
    }, [students]);

    // Single student AI evaluation handler (optional on-demand re-check)
    const handleEvaluateStudent = async (studentId: string, studentName: string) => {
        try {
            setEvaluatingId(studentId);
            const res = await fetchApi(`/ai/evaluate-student/${studentId}`, {
                method: 'POST',
            });

            // Update in local state immediately
            setStudents((prev) =>
                prev.map((s) =>
                    s.id === studentId
                        ? {
                              ...s,
                              needsSupport: res.needs_support,
                              riskScore: res.risk_probability,
                          }
                        : s
                )
            );

            const riskPct = Math.round((res.risk_probability || 0) * 100);
            if (res.needs_support) {
                toast.error(
                    `AI Alert for ${studentName}: High Risk detected (${riskPct}%). Support: true`,
                    { icon: '⚠️', duration: 4000 }
                );
            } else {
                toast.success(
                    `AI Evaluation complete for ${studentName}: Risk ${riskPct}%. Support: false (On Track).`,
                    { icon: '✨' }
                );
            }
        } catch (err: any) {
            toast.error(err.message || `Failed to evaluate ${studentName}`);
        } finally {
            setEvaluatingId(null);
        }
    };

    // Filter Logic
    const filteredStudents = useMemo(() => {
        return students.filter((s) => {
            // Apply Support status filters
            if (filterStatus === 'NEEDS_SUPPORT' && s.needsSupport !== true) return false;
            if (filterStatus === 'ON_TRACK' && s.needsSupport !== false) return false;

            // Apply Search Query
            if (!searchQuery.trim()) return true;
            const q = searchQuery.toLowerCase();
            const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
            const code = (s.studentCode || '').toLowerCase();
            const email = (s.user?.email || '').toLowerCase();
            const gender = (s.gender || '').toLowerCase();

            return fullName.includes(q) || code.includes(q) || email.includes(q) || gender.includes(q);
        });
    }, [students, filterStatus, searchQuery]);

    // Reset pagination when search or filter changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, filterStatus, pageSize]);

    // Pagination calculations
    const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
    const paginatedStudents = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredStudents.slice(start, start + pageSize);
    }, [filteredStudents, currentPage, pageSize]);

    // Toggle card filter
    const handleCardFilterToggle = (target: 'ALL' | 'NEEDS_SUPPORT' | 'ON_TRACK') => {
        if (filterStatus === target && target !== 'ALL') {
            setFilterStatus('ALL');
        } else {
            setFilterStatus(target);
        }
    };

    return (
        <div className="space-y-6 text-slate-100">
            {/* ================= 1. Top Summary Report Cards (Click to Filter) ================= */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Students Card */}
                <div
                    onClick={() => handleCardFilterToggle('ALL')}
                    className={`group cursor-pointer rounded-3xl border p-5 transition-all shadow-xl backdrop-blur-xl hover:shadow-2xl ${
                        filterStatus === 'ALL'
                            ? 'border-[#1D70B8] bg-[#0F172A] ring-2 ring-[#1D70B8]/40 shadow-md'
                            : 'border-slate-800/80 bg-[#0B0F17]/90 hover:border-slate-700 hover:bg-[#0F172A]/70'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Total Students
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-500/15 text-sky-400 ring-1 ring-blue-500/30">
                            <GraduationCap className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : totalStudents}
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px]">
                        <span className="font-semibold text-slate-400">Active Roster</span>
                        <span className="font-bold text-[#38bdf8]">Click to View All</span>
                    </div>
                </div>

                {/* Students Needing Support Card (High Priority / Click to Filter) */}
                <div
                    onClick={() => handleCardFilterToggle('NEEDS_SUPPORT')}
                    className={`group cursor-pointer rounded-3xl border p-5 transition-all shadow-xl backdrop-blur-xl hover:shadow-2xl ${
                        filterStatus === 'NEEDS_SUPPORT'
                            ? 'border-rose-500 bg-rose-950/40 ring-2 ring-rose-500/40 shadow-rose-950/50 shadow-lg'
                            : needsSupportCount > 0
                            ? 'border-rose-500/40 bg-rose-950/20 hover:border-rose-500/60'
                            : 'border-slate-800/80 bg-[#0B0F17]/90 hover:border-slate-700 hover:bg-[#0F172A]/70'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-400">
                            Needs Support (AI)
                        </span>
                        <div
                            className={`flex h-9 w-9 items-center justify-center rounded-2xl ${
                                needsSupportCount > 0
                                    ? 'bg-rose-500 text-white animate-pulse shadow-md shadow-rose-500/30'
                                    : 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30'
                            }`}
                        >
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-rose-400 mt-2">
                        {loading ? '...' : needsSupportCount}
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-rose-900/40 text-[11px]">
                        <span className="font-bold text-rose-300">Support Required</span>
                        <span className="font-extrabold text-rose-400 underline">
                            {filterStatus === 'NEEDS_SUPPORT' ? 'Active Filter ✓' : 'Click to Filter'}
                        </span>
                    </div>
                </div>

                {/* On Track Card */}
                <div
                    onClick={() => handleCardFilterToggle('ON_TRACK')}
                    className={`group cursor-pointer rounded-3xl border p-5 transition-all shadow-xl backdrop-blur-xl hover:shadow-2xl ${
                        filterStatus === 'ON_TRACK'
                            ? 'border-emerald-500 bg-emerald-950/30 ring-2 ring-emerald-500/40 shadow-md'
                            : 'border-slate-800/80 bg-[#0B0F17]/90 hover:border-slate-700 hover:bg-[#0F172A]/70'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            On Track
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                            <CheckCircle2 className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : onTrackCount}
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px]">
                        <span className="font-semibold text-emerald-400">Support: false</span>
                        <span className="font-bold text-emerald-300">
                            {filterStatus === 'ON_TRACK' ? 'Active Filter ✓' : 'Click to Filter'}
                        </span>
                    </div>
                </div>

                {/* Average Attendance Rate Card */}
                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Avg Attendance Rate
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-500/15 text-[#E5A93C] ring-1 ring-amber-500/30">
                            <TrendingUp className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : `${averageAttendance}%`}
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px]">
                        <span className="font-semibold text-slate-400">Live Presence Metric</span>
                        <span className="font-bold text-[#E5A93C]">{totalStudents} Monitored</span>
                    </div>
                </div>
            </div>

            {/* ================= 2. Toolbar & Action Controls ================= */}
            <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 p-5 shadow-xl backdrop-blur-xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Search Bar */}
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by student code, name, or email..."
                            className="w-full rounded-2xl border border-slate-800 bg-[#080C14] pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-[#1D70B8] focus:bg-[#080C14] focus:outline-none focus:ring-4 focus:ring-[#1D70B8]/20 transition-all"
                        />
                    </div>

                    {/* Filter Pills & Actions */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        {/* Status Filter Buttons */}
                        <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold">
                            <button
                                type="button"
                                onClick={() => setFilterStatus('ALL')}
                                className={`rounded-xl px-3 py-1.5 transition-all cursor-pointer ${
                                    filterStatus === 'ALL'
                                        ? 'bg-slate-800 text-white shadow-xs border border-slate-700'
                                        : 'text-slate-400 hover:text-white'
                                }`}
                            >
                                All ({totalStudents})
                            </button>
                            <button
                                type="button"
                                onClick={() => setFilterStatus('NEEDS_SUPPORT')}
                                className={`rounded-xl px-3 py-1.5 transition-all cursor-pointer ${
                                    filterStatus === 'NEEDS_SUPPORT'
                                        ? 'bg-rose-600 text-white shadow-xs'
                                        : 'text-rose-400 hover:bg-rose-500/10'
                                }`}
                            >
                                Needs Support ({needsSupportCount})
                            </button>
                            <button
                                type="button"
                                onClick={() => setFilterStatus('ON_TRACK')}
                                className={`rounded-xl px-3 py-1.5 transition-all cursor-pointer ${
                                    filterStatus === 'ON_TRACK'
                                        ? 'bg-emerald-600 text-white shadow-xs'
                                        : 'text-emerald-400 hover:bg-emerald-500/10'
                                }`}
                            >
                                On Track ({onTrackCount})
                            </button>
                        </div>

                        {/* Automated AI Status Indicator & Re-sync */}
                        <div className="flex items-center gap-2">
                            <div className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-950/40 px-3.5 py-2 text-xs font-bold text-emerald-300 shadow-2xs">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                                <Sparkles className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                                <span className="hidden sm:inline">Auto-Evaluated by AI</span>
                                <span className="sm:hidden">Auto AI</span>
                            </div>

                            <button
                                type="button"
                                onClick={() => handleSyncAllAI(true)}
                                disabled={aiSyncing || loading || students.length === 0}
                                title="Re-sync AI evaluation predictions with Python AI service"
                                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-bold text-slate-300 shadow-2xs hover:bg-slate-800 hover:text-white transition-all cursor-pointer disabled:opacity-50"
                            >
                                <RefreshCw className={`h-3.5 w-3.5 ${aiSyncing ? 'animate-spin text-sky-400' : 'text-slate-400'}`} />
                                <span className="hidden md:inline">{aiSyncing ? 'Syncing...' : 'Re-sync AI'}</span>
                            </button>
                        </div>

                        {/* Refresh Button */}
                        <button
                            type="button"
                            onClick={loadStudents}
                            disabled={loading}
                            title="Refresh student roster"
                            className="rounded-2xl border border-slate-800 bg-slate-900/90 p-2.5 text-slate-400 shadow-2xs hover:bg-slate-800 hover:text-white transition-all cursor-pointer disabled:opacity-50"
                        >
                            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-[#38bdf8]' : ''}`} />
                        </button>

                        {/* Register Student Button */}
                        <Link
                            href="/users/create"
                            className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#0F3B66]/30 hover:from-[#0F2942] hover:to-[#0F3B66] transition-all cursor-pointer"
                        >
                            <UserPlus className="h-3.5 w-3.5" />
                            <span>Register Student</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* ================= 3. Responsive Predict & Students Data Table ================= */}
            <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 shadow-xl backdrop-blur-xl overflow-hidden">
                <div className="overflow-x-auto [scrollbar-width:thin]">
                    <table className="w-full min-w-[950px] text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-800 bg-slate-900/90 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                <th className="py-3.5 px-5">Student Code</th>
                                <th className="py-3.5 px-4">Student Name &amp; Profile</th>
                                <th className="py-3.5 px-4">Class &amp; Subjects</th>
                                <th className="py-3.5 px-4">Gender</th>
                                <th className="py-3.5 px-4">Attendance</th>
                                <th className="py-3.5 px-4">Support (AI)</th>
                                <th className="py-3.5 px-4">Risk Probability</th>
                                <th className="py-3.5 px-5 text-right">AI Status &amp; Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-xs">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="py-14 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <Loader2 className="h-6 w-6 animate-spin text-[#38bdf8]" />
                                            <span className="font-semibold text-slate-400">Loading student directory &amp; risk model...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedStudents.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-16 text-center">
                                        <div className="max-w-xs mx-auto space-y-2">
                                            <div className="h-12 w-12 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-slate-400">
                                                <GraduationCap className="h-6 w-6" />
                                            </div>
                                            <p className="font-bold text-slate-200">No students match your filter</p>
                                            <p className="text-xs text-slate-400">
                                                {searchQuery
                                                    ? `No students found matching "${searchQuery}".`
                                                    : filterStatus === 'NEEDS_SUPPORT'
                                                    ? 'No students currently flagged as needing support. All on track!'
                                                    : 'No student records in this view.'}
                                            </p>
                                            {filterStatus !== 'ALL' && (
                                                <button
                                                    type="button"
                                                    onClick={() => setFilterStatus('ALL')}
                                                    className="mt-2 text-xs font-bold text-[#38bdf8] hover:underline"
                                                >
                                                    View All Students
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                paginatedStudents.map((student) => {
                                    const isEvaluating = evaluatingId === student.id;
                                    const attendanceInfo = getStudentAttendance(student.attendances);
                                    const riskPct =
                                        student.riskScore !== null && student.riskScore !== undefined
                                            ? Math.round(student.riskScore * 100)
                                            : null;

                                    const initials =
                                        `${student.firstName?.[0] || ''}${student.lastName?.[0] || ''}`.toUpperCase() || 'ST';

                                    return (
                                        <tr
                                            key={student.id}
                                            className={`transition-colors hover:bg-slate-800/40 ${
                                                student.needsSupport === true ? 'bg-rose-950/25' : ''
                                            }`}
                                        >
                                            {/* 1. Student Code */}
                                            <td className="py-3.5 px-5 whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-2.5 py-1 font-mono text-[11px] font-black text-slate-200 border border-slate-800 shadow-2xs">
                                                    {student.studentCode || 'STU-XXXX'}
                                                </span>
                                            </td>

                                            {/* 2. Name & Avatar */}
                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-950 to-sky-950 border border-blue-500/30 font-black text-xs text-sky-300 shadow-2xs">
                                                        {initials}
                                                    </div>
                                                    <div className="flex flex-col overflow-hidden">
                                                        <span className="font-bold text-white truncate">
                                                            {student.firstName} {student.lastName}
                                                        </span>
                                                        <span className="text-[11px] text-slate-400 truncate">
                                                            {student.user?.email || student.phoneNumber || 'Enrolled Student'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 3. Class & Connected Subjects */}
                                            <td className="py-3.5 px-4">
                                                {student.enrollments && student.enrollments.length > 0 ? (
                                                    <div className="space-y-1 max-w-[200px]">
                                                        <div className="flex items-center gap-1.5 font-bold text-white text-xs">
                                                            <Layers className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                                                            <span className="truncate">{student.enrollments[0].class?.name}</span>
                                                        </div>
                                                        {student.enrollments[0].class?.classSubjects &&
                                                        student.enrollments[0].class.classSubjects.length > 0 ? (
                                                            <div className="flex flex-wrap items-center gap-1">
                                                                {student.enrollments[0].class.classSubjects.slice(0, 2).map((cs: any) => (
                                                                    <span
                                                                        key={cs.id}
                                                                        className="inline-flex items-center gap-1 rounded bg-slate-900 border border-slate-700/60 px-1.5 py-0.5 text-[9px] text-slate-300"
                                                                        title={`${cs.subject?.name} (${cs.subject?.code})`}
                                                                    >
                                                                        <BookOpen className="h-2.5 w-2.5 text-sky-400" />
                                                                        <span className="truncate max-w-[65px]">{cs.subject?.name}</span>
                                                                    </span>
                                                                ))}
                                                                {student.enrollments[0].class.classSubjects.length > 2 && (
                                                                    <Link
                                                                        href="/enrollments"
                                                                        className="text-[9px] text-sky-400 font-bold bg-sky-950/60 px-1.5 py-0.5 rounded border border-sky-800/40 hover:underline"
                                                                        title="View all enrolled subjects"
                                                                    >
                                                                        +{student.enrollments[0].class.classSubjects.length - 2}
                                                                    </Link>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-[10px] text-slate-500 italic">No subjects in class</span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <Link
                                                        href="/enrollments"
                                                        className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-400 hover:text-sky-300 bg-sky-950/30 border border-sky-800/40 px-2 py-1 rounded-lg hover:bg-sky-900/40 transition-all"
                                                    >
                                                        <Plus className="h-3 w-3" />
                                                        <span>Enroll</span>
                                                    </Link>
                                                )}
                                            </td>

                                            {/* 3. Gender */}
                                            <td className="py-3.5 px-4 whitespace-nowrap text-slate-300">
                                                {student.gender ? (
                                                    <span className="capitalize">{student.gender.toLowerCase()}</span>
                                                ) : (
                                                    <span className="text-slate-500">N/A</span>
                                                )}
                                            </td>

                                            {/* 4. Attendance Rate */}
                                            <td className="py-3.5 px-4 whitespace-nowrap">
                                                {attendanceInfo.badge}
                                            </td>

                                            {/* 5. Support (AI Boolean true / false as returned by AI service) */}
                                            <td className="py-3.5 px-4 whitespace-nowrap">
                                                {student.needsSupport === true ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40 px-2.5 py-1 text-xs font-black shadow-2xs">
                                                        <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                                                        <span>Needs Support (true)</span>
                                                    </span>
                                                ) : student.needsSupport === false ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40 px-2.5 py-1 text-xs font-black shadow-2xs">
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                                                        <span>On Track (false)</span>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 text-slate-400 border border-slate-700 px-2.5 py-1 text-[11px] font-medium">
                                                        <Loader2 className="h-3 w-3 animate-spin text-sky-400" />
                                                        <span>Auto-evaluating...</span>
                                                    </span>
                                                )}
                                            </td>

                                            {/* 6. Risk Probability Meter */}
                                            <td className="py-3.5 px-4 whitespace-nowrap">
                                                {riskPct !== null ? (
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="w-16 h-2 rounded-full bg-slate-800 overflow-hidden shadow-inner border border-slate-700/60">
                                                            <div
                                                                className={`h-full rounded-full transition-all duration-300 ${
                                                                    riskPct >= 65
                                                                        ? 'bg-rose-500'
                                                                        : riskPct >= 40
                                                                        ? 'bg-amber-500'
                                                                        : 'bg-emerald-500'
                                                                }`}
                                                                style={{ width: `${Math.min(100, Math.max(5, riskPct))}%` }}
                                                            />
                                                        </div>
                                                        <span
                                                            className={`font-mono text-xs font-black ${
                                                                riskPct >= 65
                                                                    ? 'text-rose-400'
                                                                    : riskPct >= 40
                                                                    ? 'text-amber-400'
                                                                    : 'text-emerald-400'
                                                                }`}
                                                        >
                                                            {riskPct}%
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-slate-500 font-mono text-[11px]">Auto-calculating...</span>
                                                )}
                                            </td>

                                            {/* 7. AI Status & Action (Auto-evaluated by AI) */}
                                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                                {isEvaluating ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-sky-950/60 text-sky-300 border border-sky-800/40 px-3 py-1.5 text-xs font-bold shadow-2xs">
                                                        <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
                                                        <span>Evaluating...</span>
                                                    </span>
                                                ) : student.needsSupport === true ? (
                                                    <div className="inline-flex items-center justify-end gap-2">
                                                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/40 px-3 py-1.5 text-xs font-black shadow-2xs">
                                                            <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                                                            <span>Immediate Support Needed</span>
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleEvaluateStudent(
                                                                    student.id,
                                                                    `${student.firstName} ${student.lastName}`
                                                                )
                                                            }
                                                            title="Re-run AI prediction for this student"
                                                            disabled={isEvaluating || aiSyncing}
                                                            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer disabled:opacity-50"
                                                        >
                                                            <RefreshCw className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                ) : student.needsSupport === false ? (
                                                    <div className="inline-flex items-center justify-end gap-2">
                                                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-3 py-1.5 text-xs font-bold shadow-2xs">
                                                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                                                            <span>On Track • Auto-Monitored</span>
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleEvaluateStudent(
                                                                    student.id,
                                                                    `${student.firstName} ${student.lastName}`
                                                                )
                                                            }
                                                            title="Re-run AI prediction for this student"
                                                            disabled={isEvaluating || aiSyncing}
                                                            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer disabled:opacity-50"
                                                        >
                                                            <RefreshCw className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800/80 text-slate-400 border border-slate-700 px-3 py-1.5 text-xs font-medium">
                                                        <Loader2 className="h-3 w-3 animate-spin text-sky-400" />
                                                        <span>Auto-evaluating...</span>
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* ================= 4. Pagination & Summary Bar ================= */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-800/80 bg-slate-900/60 text-xs text-slate-400">
                    {/* Range Info */}
                    <div className="flex items-center gap-2">
                        <span>
                            Showing{' '}
                            <strong className="text-white">
                                {filteredStudents.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}
                            </strong>{' '}
                            to{' '}
                            <strong className="text-white">
                                {Math.min(currentPage * pageSize, filteredStudents.length)}
                            </strong>{' '}
                            of <strong className="text-white">{filteredStudents.length}</strong> students
                        </span>

                        {/* Page Size Selector */}
                        <div className="flex items-center gap-1.5 ml-3">
                            <span className="text-slate-500 text-[11px]">Per page:</span>
                            <select
                                value={pageSize}
                                onChange={(e) => setPageSize(Number(e.target.value))}
                                className="rounded-lg border border-slate-800 bg-[#080C14] px-2 py-1 text-xs text-slate-300 focus:border-[#1D70B8] focus:outline-none cursor-pointer"
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                            </select>
                        </div>
                    </div>

                    {/* Pagination Controls */}
                    <div className="flex items-center gap-1">
                        {/* First Page */}
                        <button
                            type="button"
                            onClick={() => setCurrentPage(1)}
                            disabled={currentPage === 1}
                            title="First page"
                            className="p-1.5 rounded-lg border border-slate-800 bg-[#080C14] text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                            <ChevronsLeft className="h-4 w-4" />
                        </button>

                        {/* Previous Page */}
                        <button
                            type="button"
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            title="Previous page"
                            className="p-1.5 rounded-lg border border-slate-800 bg-[#080C14] text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>

                        {/* Current Page Numbers */}
                        <div className="flex items-center gap-1 px-2">
                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                                .filter((page) => {
                                    return (
                                        page === 1 ||
                                        page === totalPages ||
                                        Math.abs(page - currentPage) <= 1
                                    );
                                })
                                .map((page, idx, arr) => {
                                    const prevPage = arr[idx - 1];
                                    const showEllipsis = prevPage && page - prevPage > 1;
                                    return (
                                        <React.Fragment key={page}>
                                            {showEllipsis && (
                                                <span className="px-1 text-slate-600">...</span>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setCurrentPage(page)}
                                                className={`h-7 w-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                                    currentPage === page
                                                        ? 'bg-[#1D70B8] text-white shadow-xs'
                                                        : 'border border-slate-800 bg-[#080C14] text-slate-300 hover:bg-slate-800 hover:text-white'
                                                }`}
                                            >
                                                {page}
                                            </button>
                                        </React.Fragment>
                                    );
                                })}
                        </div>

                        {/* Next Page */}
                        <button
                            type="button"
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            title="Next page"
                            className="p-1.5 rounded-lg border border-slate-800 bg-[#080C14] text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>

                        {/* Last Page */}
                        <button
                            type="button"
                            onClick={() => setCurrentPage(totalPages)}
                            disabled={currentPage === totalPages}
                            title="Last page"
                            className="p-1.5 rounded-lg border border-slate-800 bg-[#080C14] text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                            <ChevronsRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentsRosterTable;
