"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
    School,
    Users,
    BookOpen,
    Layers,
    Search,
    RefreshCw,
    PlusCircle,
    CalendarCheck,
    Award,
    Eye,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Mail,
    Phone,
    UserCheck,
    CheckCircle2,
    X,
    ExternalLink,
    Filter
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
}

export interface ClassSubjectAssignment {
    id: string;
    classId: string;
    subjectId: string;
    teacherId?: string | null;
    class?: {
        id: string;
        name: string;
        academicYear: string;
        teacherId?: string | null;
        enrollments?: Array<{
            id: string;
            studentId: string;
            student?: StudentRecord;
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
    academicYear: string;
    teacherId?: string | null;
    enrollments?: Array<{
        id: string;
        studentId: string;
        student?: StudentRecord;
    }>;
    classSubjects?: Array<{
        id: string;
        subject?: { id: string; name: string; code: string };
        teacher?: { id: string; firstName: string; lastName: string };
    }>;
}

export interface TeacherRecord {
    id: string;
    userId: string;
    firstName: string;
    lastName: string;
    phone?: string | null;
    createdAt?: string;
    updatedAt?: string;
    user?: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        role: string;
        isActive: boolean;
    };
    classes?: HomeroomClass[];
    classSubjects?: ClassSubjectAssignment[];
}

export interface AssignedClassInfo {
    id: string;
    name: string;
    academicYear: string;
    isHomeroom: boolean;
    subjects: Array<{ id: string; name: string; code: string }>;
    studentsCount: number;
}

export const TeacherTable: React.FC = () => {
    const [teachers, setTeachers] = useState<TeacherRecord[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [filterStatus, setFilterStatus] = useState<'ALL' | 'ASSIGNED' | 'UNASSIGNED'>('ALL');
    const [selectedTeacher, setSelectedTeacher] = useState<TeacherRecord | null>(null);

    // Pagination
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(10);

    const loadTeachers = useCallback(async () => {
        setLoading(true);
        try {
            const data = await fetchApi<TeacherRecord[]>('/teachers');
            setTeachers(Array.isArray(data) ? data : []);
        } catch (err: any) {
            console.error('Failed to load teachers roster', err);
            toast.error(err.message || 'Failed to fetch faculty teachers from backend');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadTeachers();
    }, [loadTeachers]);

    // Helper: Compute all assigned classes for a teacher (combining homeroom and teaching sections)
    const getTeacherAssignedClasses = useCallback((teacher: TeacherRecord): AssignedClassInfo[] => {
        const classMap = new Map<string, AssignedClassInfo>();

        // 1. Check direct homeroom lead classes
        teacher.classes?.forEach((c) => {
            const studentCount = c.enrollments?.length || 0;
            classMap.set(c.id, {
                id: c.id,
                name: c.name,
                academicYear: c.academicYear,
                isHomeroom: true,
                subjects: [],
                studentsCount: studentCount,
            });
        });

        // 2. Check classes assigned through classSubjects (teaching assignments)
        teacher.classSubjects?.forEach((cs) => {
            if (cs.class) {
                const existing = classMap.get(cs.class.id);
                const subj = cs.subject ? { id: cs.subject.id, name: cs.subject.name, code: cs.subject.code } : null;
                const studentCount = cs.class.enrollments?.length || 0;

                if (existing) {
                    if (subj && !existing.subjects.some((s) => s.id === subj.id)) {
                        existing.subjects.push(subj);
                    }
                    if (studentCount > existing.studentsCount) {
                        existing.studentsCount = studentCount;
                    }
                } else {
                    classMap.set(cs.class.id, {
                        id: cs.class.id,
                        name: cs.class.name,
                        academicYear: cs.class.academicYear,
                        isHomeroom: false,
                        subjects: subj ? [subj] : [],
                        studentsCount: studentCount,
                    });
                }
            }
        });

        return Array.from(classMap.values());
    }, []);

    // Helper: calculate total unique students taught by a teacher
    const getTeacherStudentsCount = useCallback((teacher: TeacherRecord): number => {
        const studentIds = new Set<string>();
        teacher.classes?.forEach((c) => {
            c.enrollments?.forEach((e) => {
                if (e.student?.id) studentIds.add(e.student.id);
            });
        });
        teacher.classSubjects?.forEach((cs) => {
            cs.class?.enrollments?.forEach((e) => {
                if (e.student?.id) studentIds.add(e.student.id);
            });
        });
        return studentIds.size;
    }, []);

    // Metrics for summary cards
    const totalTeachers = teachers.length;

    const assignedTeachersCount = useMemo(() => {
        return teachers.filter((t) => {
            const assigned = getTeacherAssignedClasses(t);
            return assigned.length > 0;
        }).length;
    }, [teachers, getTeacherAssignedClasses]);

    const totalHomeroomSections = useMemo(() => {
        return teachers.reduce((acc, t) => acc + (t.classes?.length || 0), 0);
    }, [teachers]);

    const totalSubjectAssignments = useMemo(() => {
        return teachers.reduce((acc, t) => acc + (t.classSubjects?.length || 0), 0);
    }, [teachers]);

    // Filter teachers based on search query and filterStatus
    const filteredTeachers = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();

        return teachers.filter((teacher) => {
            const assignedClasses = getTeacherAssignedClasses(teacher);
            const hasAssignments = assignedClasses.length > 0;

            if (filterStatus === 'ASSIGNED' && !hasAssignments) return false;
            if (filterStatus === 'UNASSIGNED' && hasAssignments) return false;

            if (!query) return true;

            const fullName = `${teacher.firstName} ${teacher.lastName}`.toLowerCase();
            const email = (teacher.user?.email || '').toLowerCase();
            const phone = (teacher.phone || '').toLowerCase();

            // Match class names
            const classMatch = assignedClasses.some((c) =>
                c.name.toLowerCase().includes(query) || c.academicYear.toLowerCase().includes(query)
            );

            // Match subject names/codes
            const subjectMatch = teacher.classSubjects?.some(
                (cs) =>
                    cs.subject?.name.toLowerCase().includes(query) ||
                    cs.subject?.code.toLowerCase().includes(query)
            );

            return (
                fullName.includes(query) ||
                email.includes(query) ||
                phone.includes(query) ||
                classMatch ||
                !!subjectMatch
            );
        });
    }, [teachers, searchQuery, filterStatus, getTeacherAssignedClasses]);

    // Reset to page 1 on search/filter change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, filterStatus, pageSize]);

    // Pagination calculations
    const totalPages = Math.max(1, Math.ceil(filteredTeachers.length / pageSize));
    const paginatedTeachers = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredTeachers.slice(start, start + pageSize);
    }, [filteredTeachers, currentPage, pageSize]);

    return (
        <div className="space-y-6 text-slate-100">
            {/* Top Stat Cards (Clean & Balanced) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Faculty Card */}
                <div
                    onClick={() => setFilterStatus('ALL')}
                    className={`group cursor-pointer rounded-2xl border p-5 transition-all shadow-md backdrop-blur-xl ${
                        filterStatus === 'ALL'
                            ? 'border-sky-500/60 bg-[#0F1D30] ring-1 ring-sky-500/40'
                            : 'border-slate-800/90 bg-[#0B0F17] hover:border-slate-700 hover:bg-[#0F172A]'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Total Faculty
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/25">
                            <School className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="text-3xl font-black text-white mt-2 tracking-tight">
                        {loading ? '...' : totalTeachers}
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-800/80 text-xs">
                        <span className="text-slate-400">All Instructors</span>
                        <span className="font-semibold text-sky-400">
                            {filterStatus === 'ALL' ? 'Active Filter ✓' : 'View All'}
                        </span>
                    </div>
                </div>

                {/* Assigned to Classes Card */}
                <div
                    onClick={() => setFilterStatus('ASSIGNED')}
                    className={`group cursor-pointer rounded-2xl border p-5 transition-all shadow-md backdrop-blur-xl ${
                        filterStatus === 'ASSIGNED'
                            ? 'border-emerald-500/60 bg-emerald-950/30 ring-1 ring-emerald-500/40'
                            : 'border-slate-800/90 bg-[#0B0F17] hover:border-slate-700 hover:bg-[#0F172A]'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                            Active in Classes
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                            <UserCheck className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="text-3xl font-black text-white mt-2 tracking-tight">
                        {loading ? '...' : assignedTeachersCount}
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-800/80 text-xs">
                        <span className="text-slate-400">Class Assigned</span>
                        <span className="font-semibold text-emerald-400">
                            {filterStatus === 'ASSIGNED' ? 'Active Filter ✓' : 'Filter Assigned'}
                        </span>
                    </div>
                </div>

                {/* Homeroom Lead Sections Card */}
                <div className="rounded-2xl border border-slate-800/90 bg-[#0B0F17] p-5 shadow-md backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
                            Homeroom Sections
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/25">
                            <Layers className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="text-3xl font-black text-white mt-2 tracking-tight">
                        {loading ? '...' : totalHomeroomSections}
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-800/80 text-xs">
                        <span className="text-slate-400">Classroom Leads</span>
                        <span className="text-purple-400 font-semibold">Appointed</span>
                    </div>
                </div>

                {/* Course Allocations Card */}
                <div className="rounded-2xl border border-slate-800/90 bg-[#0B0F17] p-5 shadow-md backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                            Subject Courses
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/25">
                            <BookOpen className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="text-3xl font-black text-white mt-2 tracking-tight">
                        {loading ? '...' : totalSubjectAssignments}
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-800/80 text-xs">
                        <span className="text-slate-400">Course Allocations</span>
                        <span className="text-amber-400 font-semibold">Taught</span>
                    </div>
                </div>
            </div>

            {/* Main Table Container */}
            <div className="rounded-2xl border border-slate-800/90 bg-[#0B0F17] shadow-xl overflow-hidden">
                {/* Search & Actions Header */}
                <div className="p-5 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Title */}
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-sm">
                            <School className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">Faculty &amp; Teachers Roster</h2>
                            <p className="text-xs text-slate-400">All registered instructors, assigned classes, and teaching subjects</p>
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        {/* Search Input */}
                        <div className="relative w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search faculty, class, subject..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-xl border border-slate-800 bg-[#080C14] pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-sky-500 focus:outline-none transition-colors"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>

                        {/* Filter dropdown */}
                        <div className="relative">
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value as any)}
                                className="appearance-none rounded-xl border border-slate-800 bg-[#080C14] px-3.5 py-2 pr-8 text-xs font-semibold text-slate-300 focus:border-sky-500 focus:outline-none cursor-pointer"
                            >
                                <option value="ALL">All Faculty ({totalTeachers})</option>
                                <option value="ASSIGNED">Assigned to Classes ({assignedTeachersCount})</option>
                                <option value="UNASSIGNED">Unassigned ({totalTeachers - assignedTeachersCount})</option>
                            </select>
                            <Filter className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                        </div>

                        {/* Reload Button */}
                        <button
                            type="button"
                            onClick={loadTeachers}
                            disabled={loading}
                            title="Refresh Faculty Roster"
                            className="p-2 rounded-xl border border-slate-800 bg-[#080C14] text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
                        >
                            <RefreshCw className={`h-4 w-4 text-sky-400 ${loading ? 'animate-spin' : ''}`} />
                        </button>

                        {/* Assign to Class Shortcut */}
                        <Link
                            href="/classes"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D70B8] hover:bg-[#155b96] text-white font-bold text-xs px-3.5 py-2 shadow-sm transition-all cursor-pointer"
                        >
                            <PlusCircle className="h-4 w-4" />
                            <span>Assign Class &amp; Subject</span>
                        </Link>
                    </div>
                </div>

                {/* Faculty Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300 border-collapse">
                        <thead className="border-b border-slate-800 bg-slate-900/90 text-xs font-bold uppercase tracking-wider text-slate-400">
                            <tr>
                                <th className="py-3.5 px-6">Teacher &amp; Profile</th>
                                <th className="py-3.5 px-4">Contact Phone</th>
                                <th className="py-3.5 px-5">Assigned Class Section</th>
                                <th className="py-3.5 px-5">Teaching Subjects</th>
                                <th className="py-3.5 px-4">Enrolled Students</th>
                                <th className="py-3.5 px-4">Status</th>
                                <th className="py-3.5 px-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="py-16 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <RefreshCw className="h-6 w-6 animate-spin text-sky-400" />
                                            <span className="font-semibold text-slate-300">Loading faculty roster from backend...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedTeachers.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-16 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <School className="h-8 w-8 text-slate-600 mb-1" />
                                            <span className="font-bold text-slate-200">No faculty members found</span>
                                            <span className="text-xs text-slate-400">
                                                {searchQuery
                                                    ? 'No teacher records match your search query'
                                                    : 'No teacher accounts registered in the database'}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                paginatedTeachers.map((teacher) => {
                                    const fullName = `${teacher.firstName} ${teacher.lastName}`.trim();
                                    const initials = `${teacher.firstName?.[0] || ''}${teacher.lastName?.[0] || ''}`.toUpperCase() || 'TR';
                                    const email = teacher.user?.email || 'No email registered';
                                    const phone = teacher.phone || null;
                                    const assignedClasses = getTeacherAssignedClasses(teacher);
                                    const teachingSubjects = teacher.classSubjects || [];
                                    const studentsCount = getTeacherStudentsCount(teacher);

                                    return (
                                        <tr
                                            key={teacher.id}
                                            className="hover:bg-slate-800/40 transition-colors group"
                                        >
                                            {/* 1. Teacher Profile (Clean Avatar + Name + Email underneath, NO big bulky role badge) */}
                                            <td className="py-4 px-6 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-950 to-sky-950 border border-blue-500/30 font-black text-xs text-sky-300 shadow-2xs">
                                                        {initials}
                                                    </div>
                                                    <div className="flex flex-col overflow-hidden max-w-[200px]">
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedTeacher(teacher)}
                                                            className="font-bold text-white group-hover:text-sky-400 transition-colors text-left cursor-pointer hover:underline text-sm truncate"
                                                        >
                                                            {fullName}
                                                        </button>
                                                        <span className="text-[11px] text-slate-400 truncate">
                                                            {email}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 2. Contact Phone */}
                                            <td className="py-4 px-4 whitespace-nowrap">
                                                {phone ? (
                                                    <div className="flex items-center gap-1.5 text-xs text-slate-300 font-mono">
                                                        <Phone className="h-3 w-3 text-slate-500 shrink-0" />
                                                        <span>{phone}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-slate-500 italic">No phone</span>
                                                )}
                                            </td>

                                            {/* 3. Assigned Class Section */}
                                            <td className="py-4 px-5 whitespace-nowrap">
                                                {assignedClasses.length > 0 ? (
                                                    <div className="flex flex-col gap-1">
                                                        {assignedClasses.map((ac) => (
                                                            <div key={ac.id} className="flex items-center gap-1.5 flex-wrap">
                                                                <span className="inline-flex items-center gap-1.5 rounded-lg bg-purple-500/10 border border-purple-500/25 px-2.5 py-1 text-xs font-semibold text-purple-200">
                                                                    <Layers className="h-3 w-3 text-purple-400 shrink-0" />
                                                                    <span>{ac.name}</span>
                                                                    <span className="text-[11px] font-mono text-slate-400">
                                                                        ({ac.academicYear})
                                                                    </span>
                                                                </span>
                                                                {ac.isHomeroom && (
                                                                    <span className="inline-flex items-center rounded-md bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                                                                        Homeroom Lead
                                                                    </span>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-xs text-slate-500 italic">No class assigned</span>
                                                        <Link
                                                            href="/classes"
                                                            className="inline-flex items-center gap-0.5 text-xs font-bold text-sky-400 hover:text-sky-300 hover:underline"
                                                        >
                                                            <PlusCircle className="h-3 w-3" />
                                                            <span>Assign</span>
                                                        </Link>
                                                    </div>
                                                )}
                                            </td>

                                            {/* 4. Teaching Subjects */}
                                            <td className="py-4 px-5 whitespace-nowrap">
                                                {teachingSubjects.length > 0 ? (
                                                    <div className="flex flex-col gap-1">
                                                        <div className="flex flex-wrap gap-1">
                                                            {teachingSubjects.map((cs) => (
                                                                <span
                                                                    key={cs.id}
                                                                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/10 border border-sky-500/25 px-2.5 py-1 text-xs font-medium text-sky-200"
                                                                    title={`${cs.subject?.name} (${cs.subject?.code}) in ${cs.class?.name || 'Class'}`}
                                                                >
                                                                    <BookOpen className="h-3 w-3 text-sky-400 shrink-0" />
                                                                    <span>{cs.subject?.name}</span>
                                                                    <span className="font-mono text-[10px] text-sky-300/80">
                                                                        ({cs.subject?.code})
                                                                    </span>
                                                                </span>
                                                            ))}
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedTeacher(teacher)}
                                                            className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 hover:underline inline-flex items-center gap-1 self-start cursor-pointer pt-0.5"
                                                        >
                                                            <Eye className="h-2.5 w-2.5" />
                                                            <span>View all {teachingSubjects.length} courses &amp; sections</span>
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-xs text-slate-500 italic">No courses</span>
                                                        <Link
                                                            href="/classes"
                                                            className="inline-flex items-center gap-0.5 text-xs font-bold text-sky-400 hover:text-sky-300 hover:underline"
                                                        >
                                                            <PlusCircle className="h-3 w-3" />
                                                            <span>Assign Course</span>
                                                        </Link>
                                                    </div>
                                                )}
                                            </td>

                                            {/* 5. Students Taught */}
                                            <td className="py-4 px-4 whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-lg">
                                                    <Users className="h-3.5 w-3.5 text-emerald-400" />
                                                    <span>{studentsCount} Learners</span>
                                                </span>
                                            </td>

                                            {/* 6. Status */}
                                            <td className="py-4 px-4 whitespace-nowrap">
                                                {teacher.user?.isActive !== false ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                                        Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 border border-slate-700 px-2.5 py-0.5 text-xs font-medium text-slate-400">
                                                        Inactive
                                                    </span>
                                                )}
                                            </td>

                                            {/* 7. Actions */}
                                            <td className="py-4 px-6 whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedTeacher(teacher)}
                                                        title="View Complete Teacher Workload & Roster"
                                                        className="p-1.5 rounded-xl border border-slate-800 bg-slate-900/80 text-slate-400 hover:bg-sky-500/15 hover:text-sky-300 hover:border-sky-500/30 transition-all cursor-pointer"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                    </button>
                                                    <Link
                                                        href="/attendance"
                                                        title="Take Class Attendance"
                                                        className="p-1.5 rounded-xl border border-slate-800 bg-slate-900/80 text-slate-400 hover:bg-emerald-500/15 hover:text-emerald-300 hover:border-emerald-500/30 transition-all cursor-pointer"
                                                    >
                                                        <CalendarCheck className="h-3.5 w-3.5" />
                                                    </Link>
                                                    <Link
                                                        href="/grades"
                                                        title="Enter Marks & Grades"
                                                        className="p-1.5 rounded-xl border border-slate-800 bg-slate-900/80 text-slate-400 hover:bg-amber-500/15 hover:text-amber-300 hover:border-amber-500/30 transition-all cursor-pointer"
                                                    >
                                                        <Award className="h-3.5 w-3.5" />
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                <div className="p-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                        <span>
                            Showing <strong className="text-white font-bold">{paginatedTeachers.length}</strong> of{' '}
                            <strong className="text-white font-bold">{filteredTeachers.length}</strong> Faculty Members
                        </span>
                        <select
                            value={pageSize}
                            onChange={(e) => setPageSize(Number(e.target.value))}
                            className="ml-2 rounded-xl border border-slate-800 bg-[#080C14] px-2.5 py-1 text-xs font-semibold text-slate-200 focus:outline-none cursor-pointer"
                        >
                            <option value={5}>5 per page</option>
                            <option value={10}>10 per page</option>
                            <option value={20}>20 per page</option>
                            <option value={50}>50 per page</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-1 self-end sm:self-auto">
                        <button
                            onClick={() => setCurrentPage(1)}
                            disabled={currentPage === 1 || loading}
                            className="p-1.5 rounded-xl border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            title="First Page"
                        >
                            <ChevronsLeft className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1 || loading}
                            className="p-1.5 rounded-xl border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            title="Previous Page"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="px-3 py-1 font-mono font-bold text-white bg-slate-800 rounded-xl border border-slate-700/80">
                            {currentPage} / {totalPages}
                        </span>
                        <button
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages || loading}
                            className="p-1.5 rounded-xl border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            title="Next Page"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => setCurrentPage(totalPages)}
                            disabled={currentPage === totalPages || loading}
                            className="p-1.5 rounded-xl border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            title="Last Page"
                        >
                            <ChevronsRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Teacher Details & Class Roster Modal */}
            {selectedTeacher && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
                    <div className="relative w-full max-w-2xl rounded-3xl border border-slate-800 bg-[#0B0F17] p-6 text-white shadow-2xl space-y-5 max-h-[90vh] flex flex-col">
                        {/* Modal Header */}
                        <div className="flex items-start justify-between pb-4 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white font-black text-base shadow-md ring-1 ring-white/10">
                                    {selectedTeacher.firstName?.[0]}
                                    {selectedTeacher.lastName?.[0]}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white">
                                        {selectedTeacher.firstName} {selectedTeacher.lastName}
                                    </h3>
                                    <p className="text-xs text-slate-400 mt-0.5">
                                        {selectedTeacher.user?.email || 'No email registered'} • {selectedTeacher.phone || 'No phone registered'}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedTeacher(null)}
                                className="p-1.5 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto space-y-5 pr-1 text-xs">
                            {/* Assigned Class Sections */}
                            <div className="space-y-2.5">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                                    <Layers className="h-3.5 w-3.5" />
                                    <span>Assigned Classroom Sections ({getTeacherAssignedClasses(selectedTeacher).length})</span>
                                </h4>
                                {getTeacherAssignedClasses(selectedTeacher).length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {getTeacherAssignedClasses(selectedTeacher).map((c) => (
                                            <div
                                                key={c.id}
                                                className="p-3.5 rounded-2xl border border-slate-800 bg-[#080C14] space-y-2"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-bold text-white text-sm">{c.name}</span>
                                                    <span className="font-mono text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md">
                                                        {c.academicYear}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-slate-400 flex items-center justify-between">
                                                    <span className="flex items-center gap-1.5">
                                                        <Users className="h-3.5 w-3.5 text-emerald-400" />
                                                        <strong className="text-slate-200">{c.studentsCount}</strong> Learners
                                                    </span>
                                                    {c.isHomeroom && (
                                                        <span className="text-[10px] font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded">
                                                            Homeroom Lead
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-4 rounded-xl border border-slate-800 bg-[#080C14] text-slate-400 flex items-center justify-between">
                                        <span>No class sections assigned yet.</span>
                                        <Link href="/classes" className="font-bold text-sky-400 hover:underline">
                                            + Assign to Class
                                        </Link>
                                    </div>
                                )}
                            </div>

                            {/* Assigned Teaching Course Subjects */}
                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                                        <BookOpen className="h-3.5 w-3.5" />
                                        <span>Assigned Teaching Courses ({selectedTeacher.classSubjects?.length || 0})</span>
                                    </h4>
                                    <Link
                                        href="/classes"
                                        className="text-xs font-bold text-sky-400 hover:underline inline-flex items-center gap-1"
                                    >
                                        <span>Manage in Hub</span>
                                        <ExternalLink className="h-3 w-3" />
                                    </Link>
                                </div>

                                {selectedTeacher.classSubjects && selectedTeacher.classSubjects.length > 0 ? (
                                    <div className="divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-[#080C14] overflow-hidden">
                                        {selectedTeacher.classSubjects.map((cs) => {
                                            const students = cs.class?.enrollments || [];
                                            return (
                                                <div
                                                    key={cs.id}
                                                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/30 transition-colors"
                                                >
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-mono text-xs font-bold text-sky-300 bg-sky-950/60 border border-sky-800/50 px-2 py-0.5 rounded-md">
                                                                {cs.subject?.code}
                                                            </span>
                                                            <span className="font-bold text-white text-sm">
                                                                {cs.subject?.name}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2 text-xs text-slate-400">
                                                            <Layers className="h-3.5 w-3.5 text-purple-400" />
                                                            <span>Class: <strong className="text-slate-200">{cs.class?.name}</strong></span>
                                                            <span>•</span>
                                                            <span>{students.length} Learners</span>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <Link
                                                            href="/attendance"
                                                            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-bold text-emerald-400 hover:bg-emerald-500/10 transition-all"
                                                        >
                                                            Attendance &rarr;
                                                        </Link>
                                                        <Link
                                                            href="/grades"
                                                            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-bold text-amber-400 hover:bg-amber-500/10 transition-all"
                                                        >
                                                            Grades &rarr;
                                                        </Link>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="p-6 text-center rounded-2xl border border-slate-800 bg-[#080C14] text-slate-400 space-y-2">
                                        <BookOpen className="h-6 w-6 text-slate-600 mx-auto" />
                                        <p className="text-sm font-bold text-slate-200">No course subjects assigned</p>
                                        <p className="text-xs text-slate-400">
                                            Assign this teacher to classes and courses in the Classes Hub.
                                        </p>
                                        <Link
                                            href="/classes"
                                            className="inline-flex items-center gap-1 text-xs font-bold text-sky-400 hover:underline pt-1"
                                        >
                                            <span>+ Assign Course Now</span>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                            <div className="flex items-center gap-3">
                                <Link
                                    href="/attendance"
                                    className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
                                >
                                    <span>Class Attendance</span>
                                    <ExternalLink className="h-3 w-3" />
                                </Link>
                                <span className="text-slate-600">•</span>
                                <Link
                                    href="/grades"
                                    className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1"
                                >
                                    <span>Academic Marks</span>
                                    <ExternalLink className="h-3 w-3" />
                                </Link>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedTeacher(null)}
                                className="rounded-xl border border-slate-800 px-5 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                Close View
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
export default TeacherTable;
