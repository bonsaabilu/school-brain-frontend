"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
    UserCheck,
    Search,
    Plus,
    RefreshCw,
    Trash2,
    School,
    Layers,
    X,
    Check,
    AlertTriangle,
    GraduationCap,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Users,
    Filter,
    Clock,
    AlertCircle,
    BookOpen,
    Eye,
    Award,
    ExternalLink,
    CheckCircle2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';

export interface StudentOption {
    id: string;
    studentCode: string;
    firstName: string;
    lastName: string;
    gender?: string;
    needsSupport?: boolean;
    riskScore?: number | null;
}

export interface ClassSubjectBrief {
    id: string;
    subjectId: string;
    subject?: {
        id: string;
        name: string;
        code: string;
    };
    teacherId?: string;
    teacher?: {
        id: string;
        firstName?: string;
        lastName?: string;
        user?: {
            firstName?: string;
            lastName?: string;
            email?: string;
        };
    };
}

export interface ClassOption {
    id: string;
    name: string;
    academicYear: string;
    teacherId?: string;
    classSubjects?: ClassSubjectBrief[];
}

export interface EnrollmentRecord {
    id: string;
    studentId: string;
    classId: string;
    enrolledAt: string;
    student?: StudentOption;
    class?: ClassOption;
}

export default function EnrollmentsPage() {
    const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
    const [students, setStudents] = useState<StudentOption[]>([]);
    const [classes, setClasses] = useState<ClassOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Filters & Pagination
    const [searchQuery, setSearchQuery] = useState('');
    const [classFilter, setClassFilter] = useState('ALL');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Enroll Modal State
    const [showEnrollModal, setShowEnrollModal] = useState(false);
    const [enrollFormData, setEnrollFormData] = useState({
        studentId: '',
        classId: '',
    });
    const [isSubmittingEnroll, setIsSubmittingEnroll] = useState(false);

    // Unenroll Modal State
    const [unenrollRecord, setUnenrollRecord] = useState<EnrollmentRecord | null>(null);
    const [isSubmittingUnenroll, setIsSubmittingUnenroll] = useState(false);

    // View Enrolled Subjects Modal State
    const [selectedEnrollmentSubjects, setSelectedEnrollmentSubjects] = useState<EnrollmentRecord | null>(null);

    // Load Enrollments, Students, and Classes
    const loadData = useCallback(async (showToast = false) => {
        try {
            setIsRefreshing(true);
            const [enrollmentsData, studentsData, classesData] = await Promise.all([
                fetchApi<EnrollmentRecord[]>('/enrollments'),
                fetchApi<StudentOption[]>('/students').catch(() => []),
                fetchApi<ClassOption[]>('/classes').catch(() => []),
            ]);

            if (Array.isArray(enrollmentsData)) {
                setEnrollments(enrollmentsData);
            }
            if (Array.isArray(studentsData)) {
                setStudents(studentsData);
            }
            if (Array.isArray(classesData)) {
                setClasses(classesData);
            }

            if (showToast) {
                toast.success('Enrollment records synchronized.');
            }
        } catch (error: any) {
            console.error('Failed to load enrollments:', error);
            toast.error(error.message || 'Failed to load enrollments.');
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Handle Enroll Student
    const handleEnroll = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!enrollFormData.studentId || !enrollFormData.classId) {
            toast.error('Please select both a student and a class section.');
            return;
        }

        // Check if student already enrolled in this class locally
        const alreadyEnrolled = enrollments.some(
            (enr) =>
                enr.studentId === enrollFormData.studentId &&
                enr.classId === enrollFormData.classId
        );
        if (alreadyEnrolled) {
            toast.error('This student is already enrolled in the selected class section.');
            return;
        }

        const st = students.find((s) => s.id === enrollFormData.studentId);
        const cls = classes.find((c) => c.id === enrollFormData.classId);
        const count = cls?.classSubjects?.length || 0;

        try {
            setIsSubmittingEnroll(true);
            await fetchApi('/enrollments', {
                method: 'POST',
                body: JSON.stringify(enrollFormData),
            });
            toast.success(
                `${st ? `${st.firstName} ${st.lastName}` : 'Student'} enrolled in ${cls?.name || 'Class'} and successfully connected to ${count} curriculum subjects!`,
                { duration: 5000 }
            );
            setShowEnrollModal(false);
            setEnrollFormData({ studentId: '', classId: '' });
            await loadData();
        } catch (error: any) {
            console.error('Failed to enroll student:', error);
            toast.error(error.message || 'Failed to enroll student.');
        } finally {
            setIsSubmittingEnroll(false);
        }
    };

    // Handle Unenroll Student
    const handleUnenroll = async () => {
        if (!unenrollRecord) return;
        try {
            setIsSubmittingUnenroll(true);
            await fetchApi(`/enrollments/${unenrollRecord.id}`, {
                method: 'DELETE',
            });
            toast.success('Enrollment removed successfully.');
            setUnenrollRecord(null);
            await loadData();
        } catch (error: any) {
            console.error('Failed to unenroll student:', error);
            toast.error(error.message || 'Failed to unenroll student.');
        } finally {
            setIsSubmittingUnenroll(false);
        }
    };

    // Filtered records
    const filteredEnrollments = useMemo(() => {
        return enrollments.filter((enr) => {
            const query = searchQuery.toLowerCase().trim();
            const studentName = `${enr.student?.firstName || ''} ${enr.student?.lastName || ''}`.toLowerCase();
            const studentCode = (enr.student?.studentCode || '').toLowerCase();
            const className = (enr.class?.name || '').toLowerCase();
            const subjectNames = (enr.class?.classSubjects || [])
                .map((cs) => `${cs.subject?.name || ''} ${cs.subject?.code || ''}`)
                .join(' ')
                .toLowerCase();

            const matchesSearch =
                !query ||
                studentName.includes(query) ||
                studentCode.includes(query) ||
                className.includes(query) ||
                subjectNames.includes(query);

            const matchesClass =
                classFilter === 'ALL' || enr.classId === classFilter;

            return matchesSearch && matchesClass;
        });
    }, [enrollments, searchQuery, classFilter]);

    // Paginated records
    const totalPages = Math.max(1, Math.ceil(filteredEnrollments.length / pageSize));
    const paginatedEnrollments = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredEnrollments.slice(start, start + pageSize);
    }, [filteredEnrollments, currentPage, pageSize]);

    // Computed Stats
    const totalEnrollmentsCount = enrollments.length;
    const uniqueStudents = new Set(enrollments.map((e) => e.studentId)).size;
    const uniqueClasses = new Set(enrollments.map((e) => e.classId)).size;
    const supportStudentsCount = enrollments.filter(
        (e) => e.student?.needsSupport
    ).length;

    // Selected Class in modal
    const selectedClassInModal = useMemo(() => {
        return classes.find((c) => c.id === enrollFormData.classId);
    }, [classes, enrollFormData.classId]);

    return (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20">
            {/* Header Banner */}
            <div className="rounded-3xl border border-slate-800/80 bg-[#0F172A]/90 p-5 sm:p-6 shadow-xl backdrop-blur-xl">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md ring-1 ring-white/10">
                                <UserCheck className="h-5 w-5" />
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                                    Student Class Enrollments
                                </h1>
                                <p className="text-xs sm:text-sm text-slate-400">
                                    Allocate students to classroom sections so they automatically receive curriculum subjects and assigned instructors.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href="/classes"
                            className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/80 px-3.5 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                        >
                            <Layers className="h-3.5 w-3.5 text-purple-400" />
                            <span>Classes &amp; Subjects Hub</span>
                        </Link>

                        <button
                            type="button"
                            onClick={() => loadData(true)}
                            disabled={isRefreshing}
                            className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/80 px-3.5 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer disabled:opacity-50"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-[#38bdf8]' : ''}`} />
                            <span>Sync</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowEnrollModal(true)}
                            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-4 py-2 text-xs font-black text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Enroll Student</span>
                        </button>
                    </div>
                </div>

                {/* Filters Row */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Search */}
                    <div className="sm:col-span-2 relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setCurrentPage(1);
                            }}
                            placeholder="Search by student name, admission code, class section, or subject name..."
                            className="w-full rounded-2xl border border-slate-800 bg-[#080C14] pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                        />
                    </div>

                    {/* Class Selector Filter */}
                    <div className="relative">
                        <select
                            value={classFilter}
                            onChange={(e) => {
                                setClassFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                        >
                            <option value="ALL">All Class Sections ({classes.length})</option>
                            {classes.map((cls) => (
                                <option key={cls.id} value={cls.id}>
                                    {cls.name} ({cls.academicYear})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Total Enrollments
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                            <UserCheck className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : totalEnrollmentsCount}
                    </div>
                    <span className="text-[11px] font-semibold text-sky-400 mt-1 block">
                        Registered Class Seats
                    </span>
                </div>

                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Enrolled Students
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                            <GraduationCap className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : uniqueStudents}
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-400 mt-1 block">
                        Active Learners in Classes
                    </span>
                </div>

                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Sections Filled
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
                            <Layers className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : uniqueClasses}
                    </div>
                    <span className="text-[11px] font-semibold text-purple-400 mt-1 block">
                        Classrooms with Rosters
                    </span>
                </div>

                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Support Students
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                            <AlertCircle className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : supportStudentsCount}
                    </div>
                    <span className="text-[11px] font-semibold text-amber-400 mt-1 block">
                        Academic Assistance Flag
                    </span>
                </div>
            </div>

            {/* Enrollments Table */}
            <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 shadow-2xl backdrop-blur-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-sm font-black text-white">Active Student-Class Allocations</h2>
                        <p className="text-xs text-slate-400">Students enrolled in classroom sections automatically inherit all assigned subjects</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-700/60">
                            Showing {paginatedEnrollments.length} of {filteredEnrollments.length} Records
                        </span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                        <thead className="border-b border-slate-800/80 bg-slate-900/60 text-[10px] uppercase tracking-wider text-slate-400">
                            <tr>
                                <th className="px-6 py-3.5 font-extrabold">Student</th>
                                <th className="px-6 py-3.5 font-extrabold">Admission Code</th>
                                <th className="px-6 py-3.5 font-extrabold">Class Section</th>
                                <th className="px-6 py-3.5 font-extrabold">Curriculum Subjects</th>
                                <th className="px-6 py-3.5 font-extrabold">Enrolled On</th>
                                <th className="px-6 py-3.5 font-extrabold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <RefreshCw className="h-6 w-6 animate-spin text-[#38bdf8]" />
                                            <span>Loading enrollments roster...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedEnrollments.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <UserCheck className="h-8 w-8 text-slate-600" />
                                            <span className="font-bold text-slate-300">No enrollments match criteria</span>
                                            <span className="text-xs text-slate-500">
                                                {searchQuery || classFilter !== 'ALL'
                                                    ? 'Try resetting the search filters'
                                                    : 'Click "Enroll Student" to assign a student to a class section.'}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                paginatedEnrollments.map((enr) => {
                                    const st = enr.student;
                                    const studentName = st
                                        ? `${st.firstName} ${st.lastName}`.trim()
                                        : 'Unknown Student';
                                    const initials = st
                                        ? `${st.firstName?.[0] || ''}${st.lastName?.[0] || ''}`.toUpperCase()
                                        : 'ST';

                                    // Class subjects: either from enrollment.class.classSubjects or matching classes
                                    const classSubjectsList = enr.class?.classSubjects || [];

                                    return (
                                        <tr
                                            key={enr.id}
                                            className="hover:bg-slate-800/30 transition-colors group"
                                        >
                                            {/* Student Name */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white font-black text-xs shadow-sm">
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="font-bold text-white group-hover:text-[#38bdf8] transition-colors">
                                                                {studentName}
                                                            </span>
                                                            {st?.needsSupport && (
                                                                <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.5 text-[9px] font-black text-amber-300">
                                                                    Support
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className="text-[10px] text-slate-500 font-medium">
                                                            {st?.gender || 'Student'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Code */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="font-mono text-xs font-bold text-sky-400 bg-sky-950/40 border border-sky-800/40 px-2 py-0.5 rounded-lg">
                                                    {st?.studentCode || 'N/A'}
                                                </span>
                                            </td>

                                            {/* Class */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div>
                                                    <div className="flex items-center gap-1.5">
                                                        <Layers className="h-3.5 w-3.5 text-purple-400" />
                                                        <span className="font-semibold text-slate-200">
                                                            {enr.class?.name || 'Class Section'}
                                                        </span>
                                                    </div>
                                                    <span className="text-[10px] text-slate-500 block pl-5">
                                                        Year: {enr.class?.academicYear || '2025-2026'}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Enrolled Curriculum Subjects (Number link to open subjects modal) */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {classSubjectsList.length > 0 ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedEnrollmentSubjects(enr)}
                                                        className="group inline-flex items-center gap-2 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 hover:border-sky-400/60 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:text-sky-100 transition-all cursor-pointer shadow-sm hover:shadow-sky-500/20 active:scale-[0.98]"
                                                        title="Click to view connected curriculum subjects and instructors"
                                                    >
                                                        <span className="flex h-5 min-w-5 px-1.5 items-center justify-center rounded-lg bg-sky-500/25 text-[11px] font-black text-sky-200 group-hover:bg-sky-500/40 transition-colors">
                                                            {classSubjectsList.length}
                                                        </span>
                                                        <span className="underline underline-offset-4 decoration-sky-400/40 group-hover:decoration-sky-300">
                                                            {classSubjectsList.length === 1 ? 'Subject' : 'Subjects'}
                                                        </span>
                                                        <ExternalLink className="h-3 w-3 text-sky-400/70 group-hover:text-sky-300 group-hover:translate-x-0.5 transition-all" />
                                                    </button>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 bg-slate-900/60 border border-slate-800/80 px-2.5 py-1 rounded-xl">
                                                            <AlertCircle className="h-3 w-3 text-slate-500" />
                                                            0 Subjects
                                                        </span>
                                                        <Link
                                                            href="/classes"
                                                            className="text-[10px] font-bold text-sky-400 hover:underline"
                                                        >
                                                            + Assign
                                                        </Link>
                                                    </div>
                                                )}
                                            </td>

                                            {/* Enrolled Date */}
                                            <td className="px-6 py-4 whitespace-nowrap text-slate-400">
                                                <div className="flex items-center gap-1.5 text-[11px]">
                                                    <Calendar className="h-3 w-3 text-slate-500" />
                                                    <span>{new Date(enr.enrolledAt).toLocaleDateString()}</span>
                                                </div>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {classSubjectsList.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedEnrollmentSubjects(enr)}
                                                            title="View Enrolled Subjects"
                                                            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900/80 text-slate-400 hover:bg-sky-500/10 hover:text-sky-400 hover:border-sky-500/30 transition-all cursor-pointer"
                                                        >
                                                            <Eye className="h-3.5 w-3.5" />
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setUnenrollRecord(enr)}
                                                        title="Unenroll student from class"
                                                        className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-xs font-bold text-slate-400 hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400 transition-all cursor-pointer"
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                        <span>Unenroll</span>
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

                {/* Pagination Toolbar */}
                {filteredEnrollments.length > pageSize && (
                    <div className="px-6 py-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                        <span>
                            Page {currentPage} of {totalPages}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-40 transition-all cursor-pointer"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-40 transition-all cursor-pointer"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* ================= ENROLL STUDENT MODAL ================= */}
            {showEnrollModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                                    <UserCheck className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Enroll Student in Class</h3>
                                    <p className="text-xs text-slate-400">Student will automatically receive all curriculum subjects for this section</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowEnrollModal(false)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleEnroll} className="space-y-4">
                            {/* Student Picker */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <GraduationCap className="h-3.5 w-3.5 text-[#38bdf8]" />
                                    <span>Select Student</span>
                                    <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={enrollFormData.studentId}
                                    onChange={(e) => setEnrollFormData({ ...enrollFormData, studentId: e.target.value })}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="">Select a student to enroll...</option>
                                    {students.map((st) => (
                                        <option key={st.id} value={st.id}>
                                            {st.firstName} {st.lastName} ({st.studentCode})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Class Picker */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <Layers className="h-3.5 w-3.5 text-[#38bdf8]" />
                                    <span>Select Class Section</span>
                                    <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={enrollFormData.classId}
                                    onChange={(e) => setEnrollFormData({ ...enrollFormData, classId: e.target.value })}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="">Select class section...</option>
                                    {classes.map((cls) => (
                                        <option key={cls.id} value={cls.id}>
                                            {cls.name} ({cls.academicYear})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Subject Inclusion Preview */}
                            {selectedClassInModal && (
                                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-2.5 animate-in fade-in">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                                            <span>Curriculum Subjects Automatically Connected via {selectedClassInModal.name}</span>
                                        </span>
                                        <span className="text-[10px] font-mono text-emerald-300 bg-emerald-900/50 border border-emerald-700/50 px-2.5 py-0.5 rounded-md font-black">
                                            {selectedClassInModal.classSubjects?.length || 0} Connected
                                        </span>
                                    </div>

                                    <p className="text-[11px] text-slate-300">
                                        Enrolling this student will automatically connect them to each of the following subjects and instructors:
                                    </p>

                                    {selectedClassInModal.classSubjects && selectedClassInModal.classSubjects.length > 0 ? (
                                        <div className="flex flex-wrap gap-1.5 pt-1 max-h-36 overflow-y-auto">
                                            {selectedClassInModal.classSubjects.map((cs) => {
                                                const teacherName = cs.teacher
                                                    ? `${cs.teacher.firstName || cs.teacher.user?.firstName || ''} ${cs.teacher.lastName || cs.teacher.user?.lastName || ''}`.trim()
                                                    : 'No teacher yet';
                                                return (
                                                    <div
                                                        key={cs.id}
                                                        className="inline-flex items-center gap-1.5 text-[11px] bg-slate-900/90 border border-slate-800 rounded-xl px-2.5 py-1 text-slate-200"
                                                    >
                                                        <BookOpen className="h-3 w-3 text-sky-400 shrink-0" />
                                                        <span className="font-semibold text-white">{cs.subject?.name}</span>
                                                        <span className="text-[9px] text-sky-400 font-mono">({cs.subject?.code})</span>
                                                        <span className="text-[10px] text-emerald-400">· {teacherName}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="text-[11px] text-amber-400/90 space-y-1">
                                            <p className="italic">
                                                No curriculum subjects have been linked to this class section yet.
                                            </p>
                                            <Link href="/classes" className="text-sky-400 underline font-bold block">
                                                Assign subjects to this class in Classes Hub &rarr;
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setShowEnrollModal(false)}
                                    className="rounded-2xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmittingEnroll}
                                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2 text-xs font-black text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmittingEnroll ? (
                                        <>
                                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                            <span>Enrolling...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-3.5 w-3.5" />
                                            <span>Confirm Enrollment</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ================= ENROLLED SUBJECTS DETAIL MODAL ================= */}
            {selectedEnrollmentSubjects && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-xl rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                                    <BookOpen className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">
                                        {selectedEnrollmentSubjects.student?.firstName} {selectedEnrollmentSubjects.student?.lastName}
                                    </h3>
                                    <p className="text-xs text-slate-400">
                                        Enrolled in {selectedEnrollmentSubjects.class?.name} ({selectedEnrollmentSubjects.class?.academicYear})
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedEnrollmentSubjects(null)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Summary Header */}
                        <div className="rounded-2xl border border-slate-800 bg-[#080C14] p-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 block">Classroom Section</span>
                                <span className="text-sm font-black text-white">{selectedEnrollmentSubjects.class?.name}</span>
                            </div>
                            <div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 block">Student Code</span>
                                <span className="font-mono text-xs text-sky-400">{selectedEnrollmentSubjects.student?.studentCode}</span>
                            </div>
                            <div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 block">Enrolled Date</span>
                                <span className="text-xs text-slate-300">
                                    {new Date(selectedEnrollmentSubjects.enrolledAt).toLocaleDateString()}
                                </span>
                            </div>
                        </div>

                        {/* Subjects Roster */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
                                    Enrolled Curriculum Subjects ({selectedEnrollmentSubjects.class?.classSubjects?.length || 0})
                                </h4>
                                <Link
                                    href="/classes"
                                    className="text-xs font-bold text-sky-400 hover:underline inline-flex items-center gap-1"
                                >
                                    <span>Manage Class Subjects</span>
                                    <ExternalLink className="h-3 w-3" />
                                </Link>
                            </div>

                            {selectedEnrollmentSubjects.class?.classSubjects &&
                            selectedEnrollmentSubjects.class.classSubjects.length > 0 ? (
                                <div className="divide-y divide-slate-800/80 rounded-2xl border border-slate-800 bg-[#080C14] overflow-hidden">
                                    {selectedEnrollmentSubjects.class.classSubjects.map((cs) => {
                                        const teacherName = cs.teacher
                                            ? `${cs.teacher.firstName || cs.teacher.user?.firstName || ''} ${cs.teacher.lastName || cs.teacher.user?.lastName || ''}`.trim()
                                            : 'No teacher assigned yet';
                                        return (
                                            <div
                                                key={cs.id}
                                                className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-800/30 transition-colors"
                                            >
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-mono text-xs font-bold text-sky-400 bg-sky-950/50 border border-sky-800/40 px-2 py-0.5 rounded-lg">
                                                            {cs.subject?.code}
                                                        </span>
                                                        <span className="font-bold text-white text-xs">
                                                            {cs.subject?.name}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                                                        <School className="h-3.5 w-3.5 text-emerald-400" />
                                                        <span>Instructor: {teacherName}</span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Link
                                                        href="/grades"
                                                        className="p-1.5 rounded-xl border border-slate-800 bg-slate-900/80 text-amber-400 hover:bg-amber-500/10 hover:border-amber-500/30 transition-all text-[11px] font-bold inline-flex items-center gap-1"
                                                        title="Enter or View Grades"
                                                    >
                                                        <Award className="h-3.5 w-3.5" />
                                                        <span className="hidden sm:inline">Grades</span>
                                                    </Link>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="p-8 text-center rounded-2xl border border-slate-800 bg-[#080C14] text-slate-400 space-y-2">
                                    <BookOpen className="h-8 w-8 text-slate-600 mx-auto" />
                                    <p className="text-xs font-bold text-slate-300">No subjects currently assigned to {selectedEnrollmentSubjects.class?.name}</p>
                                    <p className="text-[11px] text-slate-500">
                                        Assign curriculum subjects to this class in the Classes &amp; Subjects Hub.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-end pt-3 border-t border-slate-800">
                            <button
                                type="button"
                                onClick={() => setSelectedEnrollmentSubjects(null)}
                                className="rounded-2xl border border-slate-800 px-5 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                Close Roster View
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ================= UNENROLL CONFIRMATION MODAL ================= */}
            {unenrollRecord && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-sm rounded-3xl border border-rose-500/30 bg-[#0F172A] p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-black text-white">Unenroll Student?</h3>
                                <p className="text-xs text-rose-300/80">Remove from classroom roster</p>
                            </div>
                        </div>

                        <p className="text-xs text-slate-300">
                            Are you sure you want to remove <span className="font-bold text-white">{unenrollRecord.student?.firstName} {unenrollRecord.student?.lastName}</span> from <span className="font-bold text-sky-400">{unenrollRecord.class?.name}</span>?
                        </p>

                        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                            <button
                                type="button"
                                onClick={() => setUnenrollRecord(null)}
                                className="rounded-2xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleUnenroll}
                                disabled={isSubmittingUnenroll}
                                className="inline-flex items-center gap-1.5 rounded-2xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 transition-all cursor-pointer disabled:opacity-50"
                            >
                                {isSubmittingUnenroll ? (
                                    <>
                                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                        <span>Removing...</span>
                                    </>
                                ) : (
                                    <>
                                        <Trash2 className="h-3.5 w-3.5" />
                                        <span>Confirm Unenroll</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
