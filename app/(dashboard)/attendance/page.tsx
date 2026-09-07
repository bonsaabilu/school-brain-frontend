"use client";

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
    CalendarCheck,
    CheckCircle2,
    XCircle,
    Clock,
    ShieldAlert,
    Search,
    RefreshCw,
    Plus,
    Filter,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Sparkles,
    Calendar,
    BookOpen,
    Users,
    GraduationCap,
    School,
    Trash2,
    Edit3,
    Check,
    X,
    AlertTriangle,
    ArrowUpDown,
    Download,
    UserCheck,
    CalendarDays,
    ListFilter,
    Layers
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

export interface AttendanceRecord {
    id: string;
    studentId: string;
    classSubjectId: string;
    teacherId?: string;
    date: string;
    status: AttendanceStatus;
    student?: {
        id: string;
        firstName: string;
        lastName: string;
        studentCode?: string;
        user?: {
            firstName?: string;
            lastName?: string;
            email?: string;
        };
    };
    classSubject?: {
        id: string;
        class?: {
            id: string;
            name: string;
            section?: string;
        };
        subject?: {
            id: string;
            name: string;
            code?: string;
        };
        teacher?: {
            id: string;
            user?: {
                firstName?: string;
                lastName?: string;
            };
        };
    };
    teacher?: {
        id: string;
        user?: {
            firstName?: string;
            lastName?: string;
        };
    };
}

interface StudentOption {
    id: string;
    firstName: string;
    lastName: string;
    studentCode?: string;
    user?: {
        firstName?: string;
        lastName?: string;
        email?: string;
    };
    attendances?: AttendanceRecord[];
    enrollments?: Array<{
        id: string;
        classId?: string;
        class?: {
            id: string;
            name: string;
            academicYear?: string;
        };
    }>;
}

interface ClassSubjectOption {
    id: string;
    classId?: string;
    subjectId?: string;
    teacherId?: string;
    class?: {
        id: string;
        name: string;
    };
    subject?: {
        id: string;
        name: string;
        code?: string;
    };
    teacher?: {
        id: string;
        user?: {
            firstName?: string;
            lastName?: string;
        };
    };
}

export default function AttendancePage() {
    // User authentication context
    const [adminName, setAdminName] = useState('Super Administrator');
    const [adminEmail, setAdminEmail] = useState('superadmin@schoolbrain.edu');

    // Active View Mode: 'HISTORY' (All recorded logs) or 'ROSTER' (Students quick roll call)
    const [viewTab, setViewTab] = useState<'HISTORY' | 'ROSTER'>('HISTORY');

    // Data State
    const [attendances, setAttendances] = useState<AttendanceRecord[]>([]);
    const [students, setStudents] = useState<StudentOption[]>([]);
    const [classSubjects, setClassSubjects] = useState<ClassSubjectOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Record Attendance Modal State
    const [showRecordModal, setShowRecordModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedStudentForRecord, setSelectedStudentForRecord] = useState<StudentOption | null>(null);

    const [formData, setFormData] = useState<{
        studentId: string;
        classSubjectId: string;
        date: string;
        status: AttendanceStatus;
    }>({
        studentId: '',
        classSubjectId: '',
        date: new Date().toISOString().split('T')[0],
        status: 'PRESENT',
    });

    // Quick Status Update State
    const [updatingRecordId, setUpdatingRecordId] = useState<string | null>(null);

    // Filters & Pagination
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'ALL' | AttendanceStatus>('ALL');
    const [dateFilter, setDateFilter] = useState<string>('');
    const [classSubjectFilter, setClassSubjectFilter] = useState<string>('ALL');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Active Student and Connected Subjects in Record Modal
    const activeStudentForRecord = useMemo(() => {
        const id = selectedStudentForRecord?.id || formData.studentId;
        return students.find((s) => s.id === id);
    }, [students, selectedStudentForRecord, formData.studentId]);

    const availableClassSubjectsForRecord = useMemo(() => {
        if (!activeStudentForRecord) return classSubjects;
        const enrolledClassIds = new Set(
            activeStudentForRecord.enrollments?.map((e: any) => e.classId || e.class?.id).filter(Boolean)
        );
        if (enrolledClassIds.size === 0) return classSubjects;
        return classSubjects.filter((cs) => cs.classId && enrolledClassIds.has(cs.classId));
    }, [classSubjects, activeStudentForRecord]);

    // Read stored user
    useEffect(() => {
        if (typeof window !== 'undefined') {
            try {
                const storedUser = localStorage.getItem('user');
                if (storedUser) {
                    const parsed = JSON.parse(storedUser);
                    if (parsed.firstName) {
                        setAdminName(`${parsed.firstName} ${parsed.lastName || ''}`.trim());
                    }
                    if (parsed.email) setAdminEmail(parsed.email);
                }
            } catch (e) {
                console.error(e);
            }
        }
    }, []);

    // Load Attendance Data
    const loadAttendance = useCallback(async (showToast = false) => {
        try {
            setIsRefreshing(true);
            const data = await fetchApi('/attendance');
            if (Array.isArray(data)) {
                setAttendances(data);
                if (showToast) {
                    toast.success('Attendance records synchronized.');
                }
            }
        } catch (error: any) {
            console.error('Failed to load attendance:', error);
            toast.error(error.message || 'Failed to load attendance records.');
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    }, []);

    // Load Students and Class Subjects
    const loadFormData = useCallback(async () => {
        try {
            const [stData, csData] = await Promise.all([
                fetchApi('/students').catch(() => []),
                fetchApi('/class-subjects').catch(() => [])
            ]);

            if (Array.isArray(stData)) {
                setStudents(stData);
            }
            if (Array.isArray(csData)) {
                setClassSubjects(csData);
            }
        } catch (err: any) {
            console.error('Failed to load form prerequisites:', err);
        }
    }, []);

    useEffect(() => {
        loadAttendance();
        loadFormData();
    }, [loadAttendance, loadFormData]);

    // Open Record Modal for a Specific Student from Table Action Button
    const handleOpenRecordForStudent = (student: { id: string; firstName: string; lastName: string; studentCode?: string }, defaultClassSubjectId?: string) => {
        const studentObj: StudentOption = {
            id: student.id,
            firstName: student.firstName,
            lastName: student.lastName,
            studentCode: student.studentCode
        };
        setSelectedStudentForRecord(studentObj);
        setFormData({
            studentId: student.id,
            classSubjectId: defaultClassSubjectId || (classSubjects.length > 0 ? classSubjects[0].id : ''),
            date: new Date().toISOString().split('T')[0],
            status: 'PRESENT',
        });
        setShowRecordModal(true);
    };

    // Open Generic Record Modal
    const handleOpenGeneralRecord = () => {
        setSelectedStudentForRecord(null);
        setFormData({
            studentId: students.length > 0 ? students[0].id : '',
            classSubjectId: classSubjects.length > 0 ? classSubjects[0].id : '',
            date: new Date().toISOString().split('T')[0],
            status: 'PRESENT',
        });
        setShowRecordModal(true);
    };

    // Submit Attendance Record
    const handleRecordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.studentId) {
            toast.error('Please select a student.');
            return;
        }
        if (!formData.classSubjectId) {
            toast.error('Please select a class subject.');
            return;
        }
        if (!formData.date) {
            toast.error('Please pick an attendance date.');
            return;
        }

        setIsSubmitting(true);
        try {
            await fetchApi('/attendance', {
                method: 'POST',
                body: JSON.stringify({
                    studentId: formData.studentId,
                    classSubjectId: formData.classSubjectId,
                    date: formData.date,
                    status: formData.status,
                }),
            });

            toast.success('Attendance recorded successfully!');
            setShowRecordModal(false);
            loadAttendance();
        } catch (error: any) {
            console.error('Failed to record attendance:', error);
            toast.error(error.message || 'Failed to record attendance. Check if already recorded on this date.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Quick Status Update
    const handleQuickStatusChange = async (recordId: string, newStatus: AttendanceStatus) => {
        setUpdatingRecordId(recordId);
        try {
            await fetchApi(`/attendance/${recordId}`, {
                method: 'PATCH',
                body: JSON.stringify({ status: newStatus }),
            });
            toast.success(`Status updated to ${newStatus}`);
            setAttendances((prev) =>
                prev.map((rec) => (rec.id === recordId ? { ...rec, status: newStatus } : rec))
            );
        } catch (err: any) {
            console.error('Status update failed:', err);
            toast.error(err.message || 'Failed to update attendance status.');
        } finally {
            setUpdatingRecordId(null);
        }
    };

    // Delete Record
    const handleDeleteRecord = async (recordId: string) => {
        if (!confirm('Are you sure you want to remove this attendance record?')) return;
        try {
            await fetchApi(`/attendance/${recordId}`, {
                method: 'DELETE',
            });
            toast.success('Attendance record deleted.');
            setAttendances((prev) => prev.filter((r) => r.id !== recordId));
        } catch (err: any) {
            console.error('Failed to delete attendance record:', err);
            toast.error(err.message || 'Failed to delete attendance record.');
        }
    };

    // Filtered Records (History View)
    const filteredRecords = useMemo(() => {
        return attendances.filter((record) => {
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const studentName = `${record.student?.firstName || ''} ${record.student?.lastName || ''} ${record.student?.studentCode || ''}`.toLowerCase();
                const subjectName = (record.classSubject?.subject?.name || '').toLowerCase();
                const className = (record.classSubject?.class?.name || '').toLowerCase();
                if (!studentName.includes(q) && !subjectName.includes(q) && !className.includes(q)) {
                    return false;
                }
            }

            if (statusFilter !== 'ALL' && record.status !== statusFilter) {
                return false;
            }

            if (dateFilter) {
                const recordDate = record.date ? record.date.split('T')[0] : '';
                if (recordDate !== dateFilter) {
                    return false;
                }
            }

            if (classSubjectFilter !== 'ALL' && record.classSubjectId !== classSubjectFilter) {
                return false;
            }

            return true;
        });
    }, [attendances, searchQuery, statusFilter, dateFilter, classSubjectFilter]);

    // Filtered Students (Roster View)
    const filteredStudents = useMemo(() => {
        return students.filter((student) => {
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const fullName = `${student.firstName || ''} ${student.lastName || ''} ${student.studentCode || ''}`.toLowerCase();
                if (!fullName.includes(q)) return false;
            }
            return true;
        });
    }, [students, searchQuery]);

    // Summary Statistics
    const stats = useMemo(() => {
        const total = attendances.length;
        const present = attendances.filter((r) => r.status === 'PRESENT').length;
        const absent = attendances.filter((r) => r.status === 'ABSENT').length;
        const late = attendances.filter((r) => r.status === 'LATE').length;
        const excused = attendances.filter((r) => r.status === 'EXCUSED').length;
        const presentRate = total > 0 ? Math.round((present / total) * 100) : 100;

        return { total, present, absent, late, excused, presentRate };
    }, [attendances]);

    // Pagination Calculation
    const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
    const paginatedRecords = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredRecords.slice(start, start + pageSize);
    }, [filteredRecords, currentPage, pageSize]);

    const totalStudentPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
    const paginatedStudents = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredStudents.slice(start, start + pageSize);
    }, [filteredStudents, currentPage, pageSize]);

    const getStatusBadge = (status: AttendanceStatus) => {
        switch (status) {
            case 'PRESENT':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20 shadow-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Present
                    </span>
                );
            case 'ABSENT':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-400 border border-rose-500/20 shadow-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                        Absent
                    </span>
                );
            case 'LATE':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-300 border border-amber-500/20 shadow-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                        Late
                    </span>
                );
            case 'EXCUSED':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/10 px-2.5 py-1 text-xs font-bold text-sky-400 border border-sky-500/20 shadow-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                        Excused
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-400">
                        {status}
                    </span>
                );
        }
    };

    return (
        <div className="w-full">
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20">
                    {/* Header Banner */}
                    <header className="rounded-3xl border border-slate-800/80 bg-[#0F172A]/90 p-5 sm:p-6 shadow-xl backdrop-blur-xl space-y-4">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md ring-1 ring-white/10">
                                        <CalendarCheck className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                                            Institutional Attendance Registry
                                        </h1>
                                        <p className="text-xs sm:text-sm text-slate-400">
                                            Record attendance per student, pick any day, and monitor classroom engagement.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Actions Toolbar */}
                            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => loadAttendance(true)}
                                    disabled={isRefreshing}
                                    title="Reload attendance data"
                                    className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer disabled:opacity-50"
                                >
                                    <RefreshCw className={`h-3.5 w-3.5 text-slate-400 ${isRefreshing ? 'animate-spin text-[#38bdf8]' : ''}`} />
                                    <span className="hidden sm:inline">Refresh</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={handleOpenGeneralRecord}
                                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    <Plus className="h-4 w-4" />
                                    <span>Record Attendance</span>
                                </button>
                            </div>
                        </div>

                        {/* Top Key Metrics Cards */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
                            {/* Total Records */}
                            <div className="rounded-2xl border border-slate-800/80 bg-[#080C14]/80 p-4 shadow-sm">
                                <div className="flex items-center justify-between text-slate-400">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider">Total Recorded</span>
                                    <CalendarCheck className="h-4 w-4 text-[#38bdf8]" />
                                </div>
                                <div className="mt-2 text-2xl font-black text-white">{stats.total}</div>
                                <div className="text-[10px] text-slate-500 mt-0.5">Logs in database</div>
                            </div>

                            {/* Present Rate */}
                            <div className="rounded-2xl border border-slate-800/80 bg-[#080C14]/80 p-4 shadow-sm">
                                <div className="flex items-center justify-between text-emerald-400">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider">Present Rate</span>
                                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                                </div>
                                <div className="mt-2 flex items-baseline gap-2">
                                    <span className="text-2xl font-black text-white">{stats.present}</span>
                                    <span className="text-xs font-bold text-emerald-400">({stats.presentRate}%)</span>
                                </div>
                                <div className="text-[10px] text-slate-500 mt-0.5">Active in class</div>
                            </div>

                            {/* Absent Count */}
                            <div className="rounded-2xl border border-slate-800/80 bg-[#080C14]/80 p-4 shadow-sm">
                                <div className="flex items-center justify-between text-rose-400">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider">Absent Logs</span>
                                    <XCircle className="h-4 w-4 text-rose-400" />
                                </div>
                                <div className="mt-2 text-2xl font-black text-white">{stats.absent}</div>
                                <div className="text-[10px] text-rose-400/70 mt-0.5">Requires follow-up</div>
                            </div>

                            {/* Late / Excused */}
                            <div className="rounded-2xl border border-slate-800/80 bg-[#080C14]/80 p-4 shadow-sm">
                                <div className="flex items-center justify-between text-amber-300">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider">Late & Excused</span>
                                    <Clock className="h-4 w-4 text-amber-300" />
                                </div>
                                <div className="mt-2 flex items-baseline gap-2">
                                    <span className="text-2xl font-black text-white">{stats.late + stats.excused}</span>
                                    <span className="text-xs font-medium text-slate-400">({stats.late}L / {stats.excused}E)</span>
                                </div>
                                <div className="text-[10px] text-slate-500 mt-0.5">Adjusted entries</div>
                            </div>
                        </div>

                        {/* View Switcher Tabs */}
                        <div className="flex items-center gap-2 pt-3 border-t border-slate-800/80">
                            <button
                                type="button"
                                onClick={() => {
                                    setViewTab('HISTORY');
                                    setCurrentPage(1);
                                }}
                                className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                                    viewTab === 'HISTORY'
                                        ? 'bg-[#1D70B8] text-white shadow-md'
                                        : 'bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                                }`}
                            >
                                <CalendarDays className="h-4 w-4" />
                                <span>Attendance Records Log ({filteredRecords.length})</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setViewTab('ROSTER');
                                    setCurrentPage(1);
                                }}
                                className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                                    viewTab === 'ROSTER'
                                        ? 'bg-[#1D70B8] text-white shadow-md'
                                        : 'bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                                }`}
                            >
                                <Users className="h-4 w-4" />
                                <span>Student Roster Quick-Action ({students.length})</span>
                            </button>
                        </div>
                    </header>

                    {/* Filter & Search Toolbar */}
                    <div className="rounded-3xl border border-slate-800/80 bg-[#0F172A]/90 p-4 shadow-xl backdrop-blur-xl space-y-3">
                        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                            {/* Search Input */}
                            <div className="relative flex-1">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    placeholder={
                                        viewTab === 'HISTORY'
                                            ? "Search student name, code, subject, or class..."
                                            : "Search student by name or student ID..."
                                    }
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] pl-10 pr-4 py-2 text-xs font-medium text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>

                            {viewTab === 'HISTORY' && (
                                <>
                                    {/* Date Filter */}
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-slate-400 whitespace-nowrap hidden sm:inline">Pick Date:</span>
                                        <input
                                            type="date"
                                            value={dateFilter}
                                            onChange={(e) => {
                                                setDateFilter(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                            className="rounded-2xl border border-slate-800 bg-[#080C14] px-3 py-2 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer"
                                        />
                                        {dateFilter && (
                                            <button
                                                type="button"
                                                onClick={() => setDateFilter('')}
                                                title="Clear date filter"
                                                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
                                            >
                                                <X className="h-3.5 w-3.5" />
                                            </button>
                                        )}
                                    </div>

                                    {/* Class Subject Filter */}
                                    <div className="flex items-center gap-2">
                                        <select
                                            value={classSubjectFilter}
                                            onChange={(e) => {
                                                setClassSubjectFilter(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                            className="rounded-2xl border border-slate-800 bg-[#080C14] px-3 py-2 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer max-w-[200px] truncate"
                                        >
                                            <option value="ALL">All Class Subjects</option>
                                            {classSubjects.map((cs) => (
                                                <option key={cs.id} value={cs.id}>
                                                    {cs.class?.name} - {cs.subject?.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Status Pills Filter (Only for history view) */}
                        {viewTab === 'HISTORY' && (
                            <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-800/80 [scrollbar-width:none]">
                                {(['ALL', 'PRESENT', 'ABSENT', 'LATE', 'EXCUSED'] as const).map((status) => {
                                    const isActive = statusFilter === status;
                                    return (
                                        <button
                                            key={status}
                                            type="button"
                                            onClick={() => {
                                                setStatusFilter(status);
                                                setCurrentPage(1);
                                            }}
                                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                                                isActive
                                                    ? 'bg-[#1D70B8] text-white shadow-sm ring-1 ring-[#1D70B8]'
                                                    : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-800'
                                            }`}
                                        >
                                            {status === 'ALL' ? 'All Statuses' : status}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* ================= VIEW TAB 1: ATTENDANCE HISTORY ================= */}
                    {viewTab === 'HISTORY' && (
                        <div className="rounded-3xl border border-slate-800/80 bg-[#0F172A]/90 shadow-xl backdrop-blur-xl overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-800 bg-[#0B0F17]/90 text-slate-400 font-extrabold uppercase tracking-wider text-[10px]">
                                            <th className="py-3.5 px-4 sm:px-6">Student</th>
                                            <th className="py-3.5 px-4">Class & Subject</th>
                                            <th className="py-3.5 px-4">Date Recorded</th>
                                            <th className="py-3.5 px-4">Faculty</th>
                                            <th className="py-3.5 px-4">Status</th>
                                            <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/60">
                                        {loading ? (
                                            <tr>
                                                <td colSpan={6} className="py-16 text-center text-slate-400">
                                                    <div className="flex flex-col items-center justify-center gap-3">
                                                        <RefreshCw className="h-6 w-6 animate-spin text-[#38bdf8]" />
                                                        <span className="text-xs font-bold">Synchronizing Attendance Records...</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : paginatedRecords.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="py-16 text-center text-slate-400">
                                                    <div className="flex flex-col items-center justify-center gap-2">
                                                        <CalendarCheck className="h-8 w-8 text-slate-600" />
                                                        <span className="text-sm font-bold text-slate-300">No attendance records found</span>
                                                        <p className="text-xs text-slate-500 max-w-sm">
                                                            Try adjusting your filters or click below to record a new entry.
                                                        </p>
                                                        <button
                                                            type="button"
                                                            onClick={handleOpenGeneralRecord}
                                                            className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-[#1D70B8] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#175b96] transition-all cursor-pointer"
                                                        >
                                                            <Plus className="h-3.5 w-3.5" />
                                                            <span>Record First Entry</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            paginatedRecords.map((record) => {
                                                const studentFullName = `${record.student?.firstName || ''} ${record.student?.lastName || ''}`.trim() || 'Unnamed Student';
                                                const studentInitials = `${record.student?.firstName?.[0] || ''}${record.student?.lastName?.[0] || ''}`.toUpperCase() || 'ST';
                                                const dateFormatted = record.date
                                                    ? new Date(record.date).toLocaleDateString('en-US', {
                                                          weekday: 'short',
                                                          year: 'numeric',
                                                          month: 'short',
                                                          day: 'numeric',
                                                      })
                                                    : 'N/A';
                                                const teacherFullName = `${record.teacher?.user?.firstName || record.classSubject?.teacher?.user?.firstName || ''} ${record.teacher?.user?.lastName || record.classSubject?.teacher?.user?.lastName || ''}`.trim() || 'Assigned Faculty';

                                                return (
                                                    <tr
                                                        key={record.id}
                                                        className="hover:bg-slate-800/40 transition-colors group"
                                                    >
                                                        {/* Student Identity */}
                                                        <td className="py-3 px-4 sm:px-6">
                                                            <div className="flex items-center gap-3">
                                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 text-xs font-black text-white shadow-xs">
                                                                    {studentInitials}
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <span className="font-bold text-white group-hover:text-[#38bdf8] transition-colors">
                                                                        {studentFullName}
                                                                    </span>
                                                                    <span className="text-[10px] text-slate-400 font-mono">
                                                                        {record.student?.studentCode || 'ID Pending'}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        {/* Class & Subject */}
                                                        <td className="py-3 px-4">
                                                            <div className="flex flex-col">
                                                                <span className="font-semibold text-slate-200">
                                                                    {record.classSubject?.subject?.name || 'Subject'}
                                                                </span>
                                                                <span className="text-[10px] text-[#38bdf8] font-bold">
                                                                    {record.classSubject?.class?.name || 'Class Section'}
                                                                </span>
                                                            </div>
                                                        </td>

                                                        {/* Date */}
                                                        <td className="py-3 px-4 text-slate-300 font-medium">
                                                            <div className="flex items-center gap-1.5">
                                                                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                                                                <span>{dateFormatted}</span>
                                                            </div>
                                                        </td>

                                                        {/* Teacher */}
                                                        <td className="py-3 px-4 text-slate-400">
                                                            <span className="text-xs text-slate-300">{teacherFullName}</span>
                                                        </td>

                                                        {/* Status Badge */}
                                                        <td className="py-3 px-4">
                                                            {getStatusBadge(record.status)}
                                                        </td>

                                                        {/* Actions Column */}
                                                        <td className="py-3 px-4 sm:px-6 text-right">
                                                            <div className="flex items-center justify-end gap-1.5">
                                                                {/* Record Another Day For This Student Button */}
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        if (record.student) {
                                                                            handleOpenRecordForStudent(record.student, record.classSubjectId);
                                                                        }
                                                                    }}
                                                                    title="Register another day for this student"
                                                                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-sky-400 hover:bg-sky-500/10 hover:border-sky-500/30 transition-all cursor-pointer shadow-xs"
                                                                >
                                                                    <CalendarCheck className="h-3.5 w-3.5" />
                                                                    <span className="hidden sm:inline">Pick Day</span>
                                                                </button>

                                                                {/* Quick Status Modifiers */}
                                                                <div className="inline-flex rounded-xl bg-slate-900 border border-slate-800 p-0.5">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleQuickStatusChange(record.id, 'PRESENT')}
                                                                        title="Mark Present"
                                                                        disabled={updatingRecordId === record.id || record.status === 'PRESENT'}
                                                                        className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                                                            record.status === 'PRESENT'
                                                                                ? 'bg-emerald-500 text-slate-950 shadow-xs'
                                                                                : 'text-slate-400 hover:text-emerald-400 hover:bg-slate-800'
                                                                        }`}
                                                                    >
                                                                        <Check className="h-3 w-3" />
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleQuickStatusChange(record.id, 'ABSENT')}
                                                                        title="Mark Absent"
                                                                        disabled={updatingRecordId === record.id || record.status === 'ABSENT'}
                                                                        className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                                                            record.status === 'ABSENT'
                                                                                ? 'bg-rose-500 text-white shadow-xs'
                                                                                : 'text-slate-400 hover:text-rose-400 hover:bg-slate-800'
                                                                        }`}
                                                                    >
                                                                        <X className="h-3 w-3" />
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleQuickStatusChange(record.id, 'LATE')}
                                                                        title="Mark Late"
                                                                        disabled={updatingRecordId === record.id || record.status === 'LATE'}
                                                                        className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                                                            record.status === 'LATE'
                                                                                ? 'bg-amber-500 text-slate-950 shadow-xs'
                                                                                : 'text-slate-400 hover:text-amber-400 hover:bg-slate-800'
                                                                        }`}
                                                                    >
                                                                        <Clock className="h-3 w-3" />
                                                                    </button>
                                                                </div>

                                                                {/* Delete */}
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleDeleteRecord(record.id)}
                                                                    title="Delete record"
                                                                    className="p-1.5 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer ml-0.5"
                                                                >
                                                                    <Trash2 className="h-3.5 w-3.5" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination Footer */}
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-t border-slate-800/80 bg-[#0B0F17]/80 text-xs text-slate-400">
                                <div>
                                    Showing <span className="font-bold text-white">{filteredRecords.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}</span> to{' '}
                                    <span className="font-bold text-white">{Math.min(currentPage * pageSize, filteredRecords.length)}</span> of{' '}
                                    <span className="font-bold text-white">{filteredRecords.length}</span> records
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => setCurrentPage(1)}
                                            disabled={currentPage === 1}
                                            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-40 transition-all cursor-pointer"
                                        >
                                            <ChevronsLeft className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                            disabled={currentPage === 1}
                                            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-40 transition-all cursor-pointer"
                                        >
                                            <ChevronLeft className="h-3.5 w-3.5" />
                                        </button>
                                        <span className="px-3 py-1 font-bold text-white">
                                            Page {currentPage} of {totalPages}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                            disabled={currentPage === totalPages}
                                            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-40 transition-all cursor-pointer"
                                        >
                                            <ChevronRight className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setCurrentPage(totalPages)}
                                            disabled={currentPage === totalPages}
                                            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-40 transition-all cursor-pointer"
                                        >
                                            <ChevronsRight className="h-3.5 w-3.5" />
                                        </button>
                                    </div>

                                    <select
                                        value={pageSize}
                                        onChange={(e) => {
                                            setPageSize(Number(e.target.value));
                                            setCurrentPage(1);
                                        }}
                                        className="rounded-xl border border-slate-800 bg-slate-900 px-2 py-1 text-xs font-semibold text-slate-300 focus:border-[#1D70B8] focus:outline-none cursor-pointer"
                                    >
                                        <option value={10}>10 / page</option>
                                        <option value={20}>20 / page</option>
                                        <option value={50}>50 / page</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ================= VIEW TAB 2: STUDENT ROSTER QUICK-ACTION ================= */}
                    {viewTab === 'ROSTER' && (
                        <div className="rounded-3xl border border-slate-800/80 bg-[#0F172A]/90 shadow-xl backdrop-blur-xl overflow-hidden">
                            <div className="p-4 border-b border-slate-800/80 bg-[#0B0F17]/60 flex items-center justify-between">
                                <div>
                                    <h3 className="text-sm font-bold text-white">Student Roster Roll Call</h3>
                                    <p className="text-xs text-slate-400">Click &quot;Register Attendance&quot; on any student to pick a date and log their attendance.</p>
                                </div>
                                <span className="text-xs font-bold text-sky-400 bg-sky-500/10 border border-sky-500/20 px-3 py-1 rounded-full">
                                    {students.length} Enrolled Students
                                </span>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-800 bg-[#0B0F17]/90 text-slate-400 font-extrabold uppercase tracking-wider text-[10px]">
                                            <th className="py-3.5 px-4 sm:px-6">Student Information</th>
                                            <th className="py-3.5 px-4">Student ID Code</th>
                                            <th className="py-3.5 px-4">Total Logs Recorded</th>
                                            <th className="py-3.5 px-4 sm:px-6 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/60">
                                        {loading ? (
                                            <tr>
                                                <td colSpan={4} className="py-16 text-center text-slate-400">
                                                    <div className="flex flex-col items-center justify-center gap-3">
                                                        <RefreshCw className="h-6 w-6 animate-spin text-[#38bdf8]" />
                                                        <span className="text-xs font-bold">Loading Student Roster...</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : paginatedStudents.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="py-16 text-center text-slate-400">
                                                    <div className="flex flex-col items-center justify-center gap-2">
                                                        <Users className="h-8 w-8 text-slate-600" />
                                                        <span className="text-sm font-bold text-slate-300">No students found</span>
                                                        <p className="text-xs text-slate-500">No students match your search criteria.</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            paginatedStudents.map((student) => {
                                                const fullName = `${student.firstName || ''} ${student.lastName || ''}`.trim() || 'Student';
                                                const initials = `${student.firstName?.[0] || ''}${student.lastName?.[0] || ''}`.toUpperCase() || 'ST';
                                                const studentAttendanceCount = attendances.filter((a) => a.studentId === student.id).length;

                                                return (
                                                    <tr key={student.id} className="hover:bg-slate-800/40 transition-colors group">
                                                        <td className="py-3.5 px-4 sm:px-6">
                                                            <div className="flex items-center gap-3">
                                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-xs font-black text-white shadow-xs">
                                                                    {initials}
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <span className="font-bold text-white group-hover:text-[#38bdf8] transition-colors">
                                                                        {fullName}
                                                                    </span>
                                                                    <span className="text-[10px] text-slate-400">
                                                                        {student.user?.email || 'No email registered'}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        <td className="py-3.5 px-4 font-mono font-bold text-slate-300">
                                                            <span className="inline-flex items-center gap-1 rounded-xl bg-slate-900 border border-slate-800 px-2.5 py-1 text-xs text-[#38bdf8]">
                                                                {student.studentCode || 'STU-PENDING'}
                                                            </span>
                                                        </td>

                                                        <td className="py-3.5 px-4 text-slate-300">
                                                            <span className="inline-flex items-center gap-1.5 font-bold">
                                                                <CalendarCheck className="h-3.5 w-3.5 text-slate-500" />
                                                                <span>{studentAttendanceCount} attendance logs</span>
                                                            </span>
                                                        </td>

                                                        {/* Primary Registration Button Under Action Column */}
                                                        <td className="py-3.5 px-4 sm:px-6 text-right">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleOpenRecordForStudent(student)}
                                                                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-[#0F3B66]/20 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer hover:scale-105 active:scale-95"
                                                            >
                                                                <CalendarCheck className="h-3.5 w-3.5" />
                                                                <span>Register Attendance</span>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination Footer */}
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-t border-slate-800/80 bg-[#0B0F17]/80 text-xs text-slate-400">
                                <div>
                                    Showing <span className="font-bold text-white">{filteredStudents.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}</span> to{' '}
                                    <span className="font-bold text-white">{Math.min(currentPage * pageSize, filteredStudents.length)}</span> of{' '}
                                    <span className="font-bold text-white">{filteredStudents.length}</span> students
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                        className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-40 transition-all cursor-pointer"
                                    >
                                        <ChevronLeft className="h-3.5 w-3.5" />
                                    </button>
                                    <span className="px-3 py-1 font-bold text-white">
                                        Page {currentPage} of {totalStudentPages}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setCurrentPage((p) => Math.min(totalStudentPages, p + 1))}
                                        disabled={currentPage === totalStudentPages}
                                        className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-40 transition-all cursor-pointer"
                                    >
                                        <ChevronRight className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </main>

            {/* ================= RECORD ATTENDANCE MODAL (With Date Picker & Student) ================= */}
            {showRecordModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                                    <CalendarCheck className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">
                                        {selectedStudentForRecord
                                            ? `Record Attendance for ${selectedStudentForRecord.firstName} ${selectedStudentForRecord.lastName}`
                                            : 'Record Classroom Attendance'}
                                    </h3>
                                    <p className="text-xs text-slate-400">Pick a day, class subject, and set attendance status.</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowRecordModal(false)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleRecordSubmit} className="space-y-4">
                            {/* Student Info / Selector */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <GraduationCap className="h-3.5 w-3.5 text-[#38bdf8]" />
                                    <span>Selected Student</span>
                                    <span className="text-rose-400">*</span>
                                </label>
                                {selectedStudentForRecord ? (
                                    <div className="flex items-center justify-between p-3 rounded-2xl border border-slate-800 bg-[#080C14]">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-xs font-black text-white">
                                                {selectedStudentForRecord.firstName?.[0]}
                                                {selectedStudentForRecord.lastName?.[0]}
                                            </div>
                                            <div>
                                                <span className="text-xs font-bold text-white block">
                                                    {selectedStudentForRecord.firstName} {selectedStudentForRecord.lastName}
                                                </span>
                                                <span className="text-[10px] text-slate-400 font-mono">
                                                    {selectedStudentForRecord.studentCode || 'STU-ID'}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setSelectedStudentForRecord(null)}
                                            className="text-[11px] font-bold text-sky-400 hover:underline"
                                        >
                                            Change
                                        </button>
                                    </div>
                                ) : (
                                    <select
                                        value={formData.studentId}
                                        onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                                        required
                                        className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                    >
                                        <option value="">Select Enrolled Student...</option>
                                        {students.map((st) => (
                                            <option key={st.id} value={st.id}>
                                                {st.firstName} {st.lastName} {st.studentCode ? `(${st.studentCode})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            {/* Student Enrolled Class Connection Banner */}
                            {activeStudentForRecord?.enrollments && activeStudentForRecord.enrollments.length > 0 && (
                                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-3 flex items-center justify-between text-xs animate-in fade-in">
                                    <span className="text-emerald-300 font-bold flex items-center gap-1.5">
                                        <Layers className="h-3.5 w-3.5 text-emerald-400" />
                                        <span>Class: {activeStudentForRecord.enrollments[0].class?.name}</span>
                                    </span>
                                    <span className="text-[10px] text-emerald-300 font-mono bg-emerald-900/40 border border-emerald-700/50 px-2 py-0.5 rounded-md font-bold">
                                        {availableClassSubjectsForRecord.length} Subjects Connected
                                    </span>
                                </div>
                            )}

                            {/* Class Subject Selection */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <BookOpen className="h-3.5 w-3.5 text-[#38bdf8]" />
                                    <span>Connected Class Section &amp; Subject</span>
                                    <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={formData.classSubjectId}
                                    onChange={(e) => setFormData({ ...formData, classSubjectId: e.target.value })}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="">Select Connected Class &amp; Subject...</option>
                                    {availableClassSubjectsForRecord.map((cs) => (
                                        <option key={cs.id} value={cs.id}>
                                            {cs.class?.name} - {cs.subject?.name} ({cs.teacher?.user ? `${cs.teacher.user.firstName} ${cs.teacher.user.lastName}` : 'Faculty'})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Date Picker (Pick a Day) */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="h-3.5 w-3.5 text-[#38bdf8]" />
                                        <span>Pick a Day (Attendance Date)</span>
                                        <span className="text-rose-400">*</span>
                                    </div>
                                    {/* Quick Date Presets */}
                                    <div className="flex items-center gap-1 text-[10px]">
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, date: new Date().toISOString().split('T')[0] })}
                                            className="text-sky-400 hover:text-sky-300 px-1.5 py-0.5 rounded bg-sky-500/10 border border-sky-500/20"
                                        >
                                            Today
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const y = new Date();
                                                y.setDate(y.getDate() - 1);
                                                setFormData({ ...formData, date: y.toISOString().split('T')[0] });
                                            }}
                                            className="text-slate-400 hover:text-white px-1.5 py-0.5 rounded bg-slate-800"
                                        >
                                            Yesterday
                                        </button>
                                    </div>
                                </label>
                                <input
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                />
                            </div>

                            {/* Status Selection Cards */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 block">
                                    Attendance Status
                                </label>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                    {(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'] as const).map((status) => {
                                        const isSelected = formData.status === status;
                                        return (
                                            <button
                                                key={status}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, status })}
                                                className={`py-2.5 px-3 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                                                    isSelected
                                                        ? status === 'PRESENT'
                                                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-md ring-1 ring-emerald-500/40'
                                                            : status === 'ABSENT'
                                                            ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-md ring-1 ring-rose-500/40'
                                                            : status === 'LATE'
                                                            ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-md ring-1 ring-amber-500/40'
                                                            : 'bg-sky-500/20 border-sky-500 text-sky-300 shadow-md ring-1 ring-sky-500/40'
                                                        : 'border-slate-800 bg-[#080C14] text-slate-400 hover:border-slate-700 hover:text-white'
                                                }`}
                                            >
                                                {status === 'PRESENT' && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                                                {status === 'ABSENT' && <XCircle className="h-4 w-4 text-rose-400" />}
                                                {status === 'LATE' && <Clock className="h-4 w-4 text-amber-300" />}
                                                {status === 'EXCUSED' && <ShieldAlert className="h-4 w-4 text-sky-400" />}
                                                <span>{status}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setShowRecordModal(false)}
                                    className="rounded-2xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <RefreshCw className="h-4 w-4 animate-spin" />
                                            <span>Recording...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-4 w-4" />
                                            <span>Confirm & Save</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
