"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
    Layers,
    School,
    Users,
    Search,
    Plus,
    CalendarCheck,
    GraduationCap,
    ArrowRight,
    Sparkles,
    BookOpen,
    RefreshCw,
    Edit3,
    Trash2,
    X,
    Check,
    AlertTriangle,
    UserCheck,
    Clock,
    ChevronRight,
    Eye
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';

export interface TeacherOption {
    id: string;
    firstName: string;
    lastName: string;
    phone?: string;
    user?: {
        firstName?: string;
        lastName?: string;
        email?: string;
    };
}

export interface SubjectOption {
    id: string;
    name: string;
    code: string;
}

export interface StudentRef {
    id: string;
    studentCode: string;
    firstName: string;
    lastName: string;
    needsSupport?: boolean;
}

export interface ClassSubjectRecord {
    id: string;
    classId: string;
    subjectId: string;
    teacherId?: string;
    class?: {
        id: string;
        name: string;
        academicYear?: string;
    };
    subject?: SubjectOption;
    teacher?: TeacherOption;
}

export interface EnrollmentRef {
    id: string;
    studentId: string;
    classId: string;
    enrolledAt: string;
    student?: StudentRef;
}

export interface ClassRecord {
    id: string;
    name: string;
    academicYear: string;
    teacherId?: string;
    teacher?: TeacherOption;
    enrollments?: EnrollmentRef[];
    classSubjects?: ClassSubjectRecord[];
    createdAt?: string;
}

export default function ClassesPage() {
    const [classes, setClasses] = useState<ClassRecord[]>([]);
    const [teachers, setTeachers] = useState<TeacherOption[]>([]);
    const [subjects, setSubjects] = useState<SubjectOption[]>([]);
    const [classSubjects, setClassSubjects] = useState<ClassSubjectRecord[]>([]);
    const [students, setStudents] = useState<StudentRef[]>([]);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Active View Mode: 'SECTIONS' (Classrooms) or 'ASSIGNMENTS' (Class-Subject-Teacher Matrix)
    const [activeTab, setActiveTab] = useState<'SECTIONS' | 'ASSIGNMENTS'>('SECTIONS');
    const [searchQuery, setSearchQuery] = useState('');

    // Create Class Modal
    const [showCreateClassModal, setShowCreateClassModal] = useState(false);
    const [createClassForm, setCreateClassForm] = useState({
        name: '',
        academicYear: '2025-2026',
        teacherId: '',
    });
    const [isSubmittingCreateClass, setIsSubmittingCreateClass] = useState(false);

    // Edit Class Modal
    const [editingClass, setEditingClass] = useState<ClassRecord | null>(null);
    const [editClassForm, setEditClassForm] = useState({
        name: '',
        academicYear: '2025-2026',
        teacherId: '',
    });
    const [isSubmittingEditClass, setIsSubmittingEditClass] = useState(false);

    // Delete Class Modal
    const [deletingClass, setDeletingClass] = useState<ClassRecord | null>(null);
    const [isSubmittingDeleteClass, setIsSubmittingDeleteClass] = useState(false);

    // Assign Subject to Class Modal
    const [showAssignSubjectModal, setShowAssignSubjectModal] = useState(false);
    const [assignForm, setAssignForm] = useState({
        classId: '',
        subjectId: '',
        teacherId: '',
    });
    const [isSubmittingAssign, setIsSubmittingAssign] = useState(false);

    // Reassign Teacher for ClassSubject Modal
    const [reassignTarget, setReassignTarget] = useState<ClassSubjectRecord | null>(null);
    const [newTeacherId, setNewTeacherId] = useState('');
    const [isSubmittingReassign, setIsSubmittingReassign] = useState(false);

    // Unassign Subject from Class Modal
    const [unassignTarget, setUnassignTarget] = useState<ClassSubjectRecord | null>(null);
    const [isSubmittingUnassign, setIsSubmittingUnassign] = useState(false);

    // Class Details & Roster Modal
    const [selectedClassDetails, setSelectedClassDetails] = useState<ClassRecord | null>(null);

    // Quick Enroll Modal from Class Details
    const [showQuickEnrollModal, setShowQuickEnrollModal] = useState(false);
    const [quickEnrollStudentId, setQuickEnrollStudentId] = useState('');
    const [isSubmittingQuickEnroll, setIsSubmittingQuickEnroll] = useState(false);

    // Load Data from Backend
    const loadData = useCallback(async (showToast = false) => {
        try {
            setIsRefreshing(true);
            const [classesData, teachersData, subjectsData, classSubjectsData, studentsData] =
                await Promise.all([
                    fetchApi<ClassRecord[]>('/classes'),
                    fetchApi<TeacherOption[]>('/teachers').catch(() => []),
                    fetchApi<SubjectOption[]>('/subjects').catch(() => []),
                    fetchApi<ClassSubjectRecord[]>('/class-subjects').catch(() => []),
                    fetchApi<StudentRef[]>('/students').catch(() => []),
                ]);

            if (Array.isArray(classesData)) {
                setClasses(classesData);
            }
            if (Array.isArray(teachersData)) {
                setTeachers(teachersData);
            }
            if (Array.isArray(subjectsData)) {
                setSubjects(subjectsData);
            }
            if (Array.isArray(classSubjectsData)) {
                setClassSubjects(classSubjectsData);
            }
            if (Array.isArray(studentsData)) {
                setStudents(studentsData);
            }

            if (showToast) {
                toast.success('Classes and curriculum assignments synchronized.');
            }
        } catch (error: any) {
            console.error('Failed to load classes data:', error);
            toast.error(error.message || 'Failed to load classes.');
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadData();
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            const tabParam = params.get('tab')?.toUpperCase();
            if (tabParam === 'ASSIGNMENTS' || tabParam === 'SECTIONS') {
                setActiveTab(tabParam as 'SECTIONS' | 'ASSIGNMENTS');
            }
        }
    }, [loadData]);

    // Format teacher name helper
    const getTeacherName = (t?: TeacherOption | null) => {
        if (!t) return 'Unassigned';
        const first = t.firstName || t.user?.firstName || '';
        const last = t.lastName || t.user?.lastName || '';
        return `${first} ${last}`.trim() || 'Faculty';
    };

    // 1. Handle Create Class
    const handleCreateClass = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!createClassForm.name.trim() || !createClassForm.academicYear.trim()) {
            toast.error('Class name and academic year are required.');
            return;
        }

        try {
            setIsSubmittingCreateClass(true);
            await fetchApi('/classes', {
                method: 'POST',
                body: JSON.stringify({
                    name: createClassForm.name.trim(),
                    academicYear: createClassForm.academicYear.trim(),
                    teacherId: createClassForm.teacherId || undefined,
                }),
            });
            toast.success('Class section created successfully.');
            setShowCreateClassModal(false);
            setCreateClassForm({ name: '', academicYear: '2025-2026', teacherId: '' });
            await loadData();
        } catch (error: any) {
            console.error('Failed to create class:', error);
            toast.error(error.message || 'Failed to create class.');
        } finally {
            setIsSubmittingCreateClass(false);
        }
    };

    // 2. Handle Edit Class
    const openEditClassModal = (cls: ClassRecord) => {
        setEditingClass(cls);
        setEditClassForm({
            name: cls.name,
            academicYear: cls.academicYear || '2025-2026',
            teacherId: cls.teacherId || '',
        });
    };

    const handleEditClass = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingClass) return;
        if (!editClassForm.name.trim() || !editClassForm.academicYear.trim()) {
            toast.error('Class name and academic year are required.');
            return;
        }

        try {
            setIsSubmittingEditClass(true);
            await fetchApi(`/classes/${editingClass.id}`, {
                method: 'PATCH',
                body: JSON.stringify({
                    name: editClassForm.name.trim(),
                    academicYear: editClassForm.academicYear.trim(),
                    teacherId: editClassForm.teacherId || undefined,
                }),
            });
            toast.success('Class updated successfully.');
            setEditingClass(null);
            await loadData();
        } catch (error: any) {
            console.error('Failed to update class:', error);
            toast.error(error.message || 'Failed to update class.');
        } finally {
            setIsSubmittingEditClass(false);
        }
    };

    // 3. Handle Delete Class
    const handleDeleteClass = async () => {
        if (!deletingClass) return;
        try {
            setIsSubmittingDeleteClass(true);
            await fetchApi(`/classes/${deletingClass.id}`, {
                method: 'DELETE',
            });
            toast.success(`Class section "${deletingClass.name}" deleted.`);
            setDeletingClass(null);
            await loadData();
        } catch (error: any) {
            console.error('Failed to delete class:', error);
            toast.error(error.message || 'Failed to delete class.');
        } finally {
            setIsSubmittingDeleteClass(false);
        }
    };

    // 4. Handle Assign Subject to Class
    const handleAssignSubject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!assignForm.classId || !assignForm.subjectId) {
            toast.error('Please select both a class section and a subject.');
            return;
        }

        try {
            setIsSubmittingAssign(true);
            await fetchApi('/class-subjects', {
                method: 'POST',
                body: JSON.stringify({
                    classId: assignForm.classId,
                    subjectId: assignForm.subjectId,
                    teacherId: assignForm.teacherId || undefined,
                }),
            });
            toast.success('Subject assigned to class successfully.');
            setShowAssignSubjectModal(false);
            setAssignForm({ classId: '', subjectId: '', teacherId: '' });
            await loadData();
        } catch (error: any) {
            console.error('Failed to assign subject:', error);
            toast.error(error.message || 'Failed to assign subject.');
        } finally {
            setIsSubmittingAssign(false);
        }
    };

    // 5. Handle Reassign Teacher
    const handleReassignTeacher = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reassignTarget) return;

        try {
            setIsSubmittingReassign(true);
            await fetchApi(`/class-subjects/${reassignTarget.id}`, {
                method: 'PATCH',
                body: JSON.stringify({
                    teacherId: newTeacherId || undefined,
                }),
            });
            toast.success('Instructor reassigned successfully.');
            setReassignTarget(null);
            await loadData();
        } catch (error: any) {
            console.error('Failed to reassign instructor:', error);
            toast.error(error.message || 'Failed to reassign instructor.');
        } finally {
            setIsSubmittingReassign(false);
        }
    };

    // 6. Handle Unassign Subject from Class
    const handleUnassignSubject = async () => {
        if (!unassignTarget) return;
        try {
            setIsSubmittingUnassign(true);
            await fetchApi(`/class-subjects/${unassignTarget.id}`, {
                method: 'DELETE',
            });
            toast.success('Subject removed from class section.');
            setUnassignTarget(null);
            await loadData();
        } catch (error: any) {
            console.error('Failed to remove subject assignment:', error);
            toast.error(error.message || 'Failed to unassign subject.');
        } finally {
            setIsSubmittingUnassign(false);
        }
    };

    // 7. Handle Quick Enroll Student from Class Details Modal
    const handleQuickEnroll = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedClassDetails || !quickEnrollStudentId) {
            toast.error('Please select a student.');
            return;
        }

        try {
            setIsSubmittingQuickEnroll(true);
            await fetchApi('/enrollments', {
                method: 'POST',
                body: JSON.stringify({
                    studentId: quickEnrollStudentId,
                    classId: selectedClassDetails.id,
                }),
            });
            toast.success('Student enrolled in this section.');
            setShowQuickEnrollModal(false);
            setQuickEnrollStudentId('');
            await loadData();

            // Refresh selected class details
            const updatedClass = await fetchApi<ClassRecord>(`/classes/${selectedClassDetails.id}`);
            setSelectedClassDetails(updatedClass);
        } catch (error: any) {
            console.error('Failed to enroll student:', error);
            toast.error(error.message || 'Failed to enroll student.');
        } finally {
            setIsSubmittingQuickEnroll(false);
        }
    };

    // Filtered Class Sections
    const filteredClasses = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return classes;

        return classes.filter((cls) => {
            const nameMatch = cls.name.toLowerCase().includes(query);
            const yearMatch = (cls.academicYear || '').toLowerCase().includes(query);
            const teacherMatch = getTeacherName(cls.teacher).toLowerCase().includes(query);
            const subjectMatch = cls.classSubjects?.some((cs) =>
                (cs.subject?.name || '').toLowerCase().includes(query) ||
                (cs.subject?.code || '').toLowerCase().includes(query)
            );
            return nameMatch || yearMatch || teacherMatch || subjectMatch;
        });
    }, [classes, searchQuery]);

    // Filtered ClassSubject Assignments
    const filteredAssignments = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return classSubjects;

        return classSubjects.filter((cs) => {
            const className = (cs.class?.name || '').toLowerCase();
            const subjectName = (cs.subject?.name || '').toLowerCase();
            const subjectCode = (cs.subject?.code || '').toLowerCase();
            const teacherName = getTeacherName(cs.teacher).toLowerCase();
            return (
                className.includes(query) ||
                subjectName.includes(query) ||
                subjectCode.includes(query) ||
                teacherName.includes(query)
            );
        });
    }, [classSubjects, searchQuery]);

    // Computed Stats
    const totalClassesCount = classes.length;
    const totalEnrollments = classes.reduce((acc, c) => acc + (c.enrollments?.length || 0), 0);
    const totalAssignments = classSubjects.length;

    return (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20">
            {/* Header Banner */}
            <div className="rounded-3xl border border-slate-800/80 bg-[#0F172A]/90 p-5 sm:p-6 shadow-xl backdrop-blur-xl">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md ring-1 ring-white/10">
                                <Layers className="h-5 w-5" />
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                                    Classes &amp; Curriculum Allocations
                                </h1>
                                <p className="text-xs sm:text-sm text-slate-400">
                                    Manage classroom sections, assign curriculum subjects to classes, and appoint instructors.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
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
                            onClick={() => setShowAssignSubjectModal(true)}
                            className="inline-flex items-center gap-1.5 rounded-2xl border border-purple-500/30 bg-purple-950/40 px-3.5 py-2 text-xs font-bold text-purple-300 hover:bg-purple-900/50 hover:text-white transition-all cursor-pointer"
                        >
                            <BookOpen className="h-3.5 w-3.5 text-purple-400" />
                            <span>Assign Subject to Class</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowCreateClassModal(true)}
                            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-4 py-2 text-xs font-black text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Create Class</span>
                        </button>
                    </div>
                </div>

                {/* View Tabs & Search Bar */}
                <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                    {/* View Switcher Tabs */}
                    <div className="flex items-center gap-1.5 rounded-2xl border border-slate-800 bg-[#080C14] p-1">
                        <button
                            type="button"
                            onClick={() => setActiveTab('SECTIONS')}
                            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                                activeTab === 'SECTIONS'
                                    ? 'bg-slate-800 text-white shadow-sm ring-1 ring-slate-700'
                                    : 'text-slate-400 hover:text-slate-200'
                            }`}
                        >
                            <Layers className="h-3.5 w-3.5 text-sky-400" />
                            <span>Classroom Sections ({classes.length})</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('ASSIGNMENTS')}
                            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                                activeTab === 'ASSIGNMENTS'
                                    ? 'bg-slate-800 text-white shadow-sm ring-1 ring-slate-700'
                                    : 'text-slate-400 hover:text-slate-200'
                            }`}
                        >
                            <BookOpen className="h-3.5 w-3.5 text-purple-400" />
                            <span>Subject &amp; Teacher Assignments ({classSubjects.length})</span>
                        </button>
                    </div>

                    {/* Search Bar */}
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={
                                activeTab === 'SECTIONS'
                                    ? 'Search sections by class name, year, or teacher...'
                                    : 'Search assignments by subject, class, or instructor...'
                            }
                            className="w-full rounded-2xl border border-slate-800 bg-[#080C14] pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                        />
                    </div>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Classroom Sections
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                            <Layers className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : totalClassesCount}
                    </div>
                    <span className="text-[11px] font-semibold text-sky-400 mt-1 block">
                        Registered School Divisions
                    </span>
                </div>

                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Total Enrollments
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                            <Users className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : totalEnrollments}
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-400 mt-1 block">
                        Students Allocated to Sections
                    </span>
                </div>

                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Subject Offerings
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
                            <BookOpen className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : totalAssignments}
                    </div>
                    <span className="text-[11px] font-semibold text-purple-400 mt-1 block">
                        Class-Subject-Teacher Links
                    </span>
                </div>
            </div>

            {/* ================= VIEW TAB A: CLASSROOM SECTIONS GRID ================= */}
            {activeTab === 'SECTIONS' && (
                <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                            Showing {filteredClasses.length} Classroom Sections
                        </span>
                        <Link
                            href="/enrollments"
                            className="inline-flex items-center gap-1 text-xs font-bold text-sky-400 hover:text-sky-300 hover:underline"
                        >
                            <UserCheck className="h-3.5 w-3.5" />
                            <span>Manage Student Enrollments &rarr;</span>
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {loading ? (
                            <div className="col-span-full py-16 text-center text-slate-400">
                                <div className="flex flex-col items-center justify-center gap-2">
                                    <RefreshCw className="h-7 w-7 animate-spin text-[#38bdf8]" />
                                    <span>Loading classroom sections...</span>
                                </div>
                            </div>
                        ) : filteredClasses.length === 0 ? (
                            <div className="col-span-full py-16 text-center text-slate-400 rounded-3xl border border-slate-800 bg-[#0B0F17] p-8">
                                <Layers className="h-10 w-10 text-slate-600 mx-auto mb-2" />
                                <h3 className="text-sm font-bold text-slate-200">No classes found</h3>
                                <p className="text-xs text-slate-500 mt-1">
                                    {searchQuery ? 'No classes matched your search term.' : 'Click "Create Class" to establish your first section.'}
                                </p>
                            </div>
                        ) : (
                            filteredClasses.map((cls) => {
                                const enrollmentsCount = cls.enrollments?.length || 0;
                                const subjectsCount = cls.classSubjects?.length || 0;
                                const teacherName = getTeacherName(cls.teacher);

                                return (
                                    <div
                                        key={cls.id}
                                        className="group rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl hover:border-[#1D70B8]/60 hover:bg-[#0F172A] transition-all flex flex-col justify-between"
                                    >
                                        <div className="space-y-3">
                                            {/* Header */}
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-400 ring-1 ring-sky-500/30">
                                                        {cls.academicYear}
                                                    </span>
                                                    <h3 className="text-base font-bold text-white group-hover:text-[#38bdf8] transition-colors mt-1">
                                                        {cls.name}
                                                    </h3>
                                                </div>

                                                <div className="flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditClassModal(cls)}
                                                        title="Edit Class"
                                                        className="p-1.5 rounded-xl border border-slate-800 bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
                                                    >
                                                        <Edit3 className="h-3.5 w-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeletingClass(cls)}
                                                        title="Delete Class"
                                                        className="p-1.5 rounded-xl border border-slate-800 bg-slate-900/80 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30 transition-all cursor-pointer"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Homeroom Teacher */}
                                            <div className="flex items-center gap-2 text-xs text-slate-300 pt-2 border-t border-slate-800/60">
                                                <School className="h-4 w-4 text-emerald-400 shrink-0" />
                                                <span className="text-slate-400">Homeroom:</span>
                                                <span className="font-bold text-white truncate">{teacherName}</span>
                                            </div>

                                            {/* Metrics Badges */}
                                            <div className="grid grid-cols-2 gap-2 pt-1">
                                                <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center gap-2">
                                                    <Users className="h-4 w-4 text-sky-400 shrink-0" />
                                                    <div>
                                                        <span className="text-xs font-black text-white block">{enrollmentsCount}</span>
                                                        <span className="text-[10px] text-slate-400">Students</span>
                                                    </div>
                                                </div>
                                                <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center gap-2">
                                                    <BookOpen className="h-4 w-4 text-purple-400 shrink-0" />
                                                    <div>
                                                        <span className="text-xs font-black text-white block">{subjectsCount}</span>
                                                        <span className="text-[10px] text-slate-400">Subjects</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Subjects Pill Preview */}
                                            {cls.classSubjects && cls.classSubjects.length > 0 && (
                                                <div className="space-y-1">
                                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                                                        Curriculum Courses
                                                    </span>
                                                    <div className="flex flex-wrap gap-1">
                                                        {cls.classSubjects.slice(0, 3).map((cs) => (
                                                            <span
                                                                key={cs.id}
                                                                className="inline-flex items-center gap-1 rounded-lg bg-slate-800/80 px-2 py-0.5 text-[10px] font-mono text-slate-300 border border-slate-700/60"
                                                            >
                                                                {cs.subject?.code || cs.subject?.name}
                                                            </span>
                                                        ))}
                                                        {cls.classSubjects.length > 3 && (
                                                            <span className="text-[10px] text-slate-500 font-bold px-1 py-0.5">
                                                                +{cls.classSubjects.length - 3} more
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Bottom Action Footer */}
                                        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setAssignForm({ classId: cls.id, subjectId: '', teacherId: '' });
                                                    setShowAssignSubjectModal(true);
                                                }}
                                                className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-400 hover:text-purple-300 cursor-pointer"
                                            >
                                                <Plus className="h-3 w-3" />
                                                <span>Add Subject</span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setSelectedClassDetails(cls)}
                                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                                            >
                                                <Eye className="h-3.5 w-3.5 text-sky-400" />
                                                <span>View Roster</span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}

            {/* ================= VIEW TAB B: SUBJECT & TEACHER ASSIGNMENTS MATRIX ================= */}
            {activeTab === 'ASSIGNMENTS' && (
                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 shadow-2xl backdrop-blur-xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-sm font-black text-white">Class-Subject-Teacher Assignment Matrix</h2>
                            <p className="text-xs text-slate-400">
                                Direct mappings linking academic subjects to class sections and appointing designated instructors.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowAssignSubjectModal(true)}
                            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-4 py-2 text-xs font-black text-white shadow-md hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            <span>New Assignment</span>
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-300">
                            <thead className="border-b border-slate-800/80 bg-slate-900/60 text-[10px] uppercase tracking-wider text-slate-400">
                                <tr>
                                    <th className="px-6 py-3.5 font-extrabold">Class Section</th>
                                    <th className="px-6 py-3.5 font-extrabold">Subject Course</th>
                                    <th className="px-6 py-3.5 font-extrabold">Subject Code</th>
                                    <th className="px-6 py-3.5 font-extrabold">Appointed Instructor</th>
                                    <th className="px-6 py-3.5 font-extrabold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50">
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="py-12 text-center text-slate-400">
                                            <div className="flex flex-col items-center justify-center gap-2">
                                                <RefreshCw className="h-6 w-6 animate-spin text-[#38bdf8]" />
                                                <span>Loading curriculum assignment matrix...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredAssignments.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-12 text-center text-slate-400">
                                            <BookOpen className="h-8 w-8 text-slate-600 mx-auto mb-2" />
                                            <span className="font-bold text-slate-300 block">No assignments recorded</span>
                                            <span className="text-xs text-slate-500">
                                                Click "New Assignment" to assign an academic subject to a classroom section.
                                            </span>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredAssignments.map((cs) => {
                                        const teacherName = getTeacherName(cs.teacher);

                                        return (
                                            <tr key={cs.id} className="hover:bg-slate-800/30 transition-colors group">
                                                {/* Class */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <Layers className="h-4 w-4 text-purple-400" />
                                                        <span className="font-bold text-white group-hover:text-sky-400 transition-colors">
                                                            {cs.class?.name || 'Class Section'}
                                                        </span>
                                                        <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                                                            {cs.class?.academicYear}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Subject */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <BookOpen className="h-4 w-4 text-[#38bdf8]" />
                                                        <span className="font-bold text-white">
                                                            {cs.subject?.name || 'Subject Course'}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Subject Code */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="font-mono text-xs font-bold text-sky-400 bg-sky-950/40 border border-sky-800/40 px-2 py-0.5 rounded-lg">
                                                        {cs.subject?.code || 'SUB'}
                                                    </span>
                                                </td>

                                                {/* Teacher */}
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 font-bold text-xs">
                                                            <School className="h-3.5 w-3.5" />
                                                        </div>
                                                        <div>
                                                            <span className="font-bold text-slate-200 block">{teacherName}</span>
                                                            <span className="text-[10px] text-slate-500">Instructor of Record</span>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Actions */}
                                                <td className="px-6 py-4 text-right whitespace-nowrap">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setReassignTarget(cs);
                                                                setNewTeacherId(cs.teacherId || '');
                                                            }}
                                                            title="Reassign Teacher"
                                                            className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
                                                        >
                                                            <Edit3 className="h-3 w-3 text-sky-400" />
                                                            <span>Change Teacher</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setUnassignTarget(cs)}
                                                            title="Unassign Subject"
                                                            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900/80 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30 transition-all cursor-pointer"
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
                </div>
            )}

            {/* ================= MODAL: CREATE CLASS ================= */}
            {showCreateClassModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                                    <Layers className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Create Classroom Section</h3>
                                    <p className="text-xs text-slate-400">Establish a new academic room division</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowCreateClassModal(false)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateClass} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300">
                                    Class Section Name <span className="text-rose-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={createClassForm.name}
                                    onChange={(e) => setCreateClassForm({ ...createClassForm, name: e.target.value })}
                                    placeholder="e.g. Grade 11 - Section A (Advanced STEM)"
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300">
                                    Academic Year <span className="text-rose-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={createClassForm.academicYear}
                                    onChange={(e) => setCreateClassForm({ ...createClassForm, academicYear: e.target.value })}
                                    placeholder="2025-2026"
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300">
                                    Appointed Homeroom Teacher (Optional)
                                </label>
                                <select
                                    value={createClassForm.teacherId}
                                    onChange={(e) => setCreateClassForm({ ...createClassForm, teacherId: e.target.value })}
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="">No homeroom teacher appointed</option>
                                    {teachers.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {getTeacherName(t)} {t.user?.email ? `(${t.user.email})` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateClassModal(false)}
                                    className="rounded-2xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmittingCreateClass}
                                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2 text-xs font-black text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmittingCreateClass ? (
                                        <>
                                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                            <span>Creating...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-3.5 w-3.5" />
                                            <span>Create Section</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ================= MODAL: EDIT CLASS ================= */}
            {editingClass && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                                    <Edit3 className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Edit Classroom Section</h3>
                                    <p className="text-xs text-slate-400">Modify section name or homeroom supervisor</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditingClass(null)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleEditClass} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300">Class Section Name</label>
                                <input
                                    type="text"
                                    value={editClassForm.name}
                                    onChange={(e) => setEditClassForm({ ...editClassForm, name: e.target.value })}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300">Academic Year</label>
                                <input
                                    type="text"
                                    value={editClassForm.academicYear}
                                    onChange={(e) => setEditClassForm({ ...editClassForm, academicYear: e.target.value })}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300">Homeroom Teacher</label>
                                <select
                                    value={editClassForm.teacherId}
                                    onChange={(e) => setEditClassForm({ ...editClassForm, teacherId: e.target.value })}
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="">No homeroom teacher appointed</option>
                                    {teachers.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {getTeacherName(t)} {t.user?.email ? `(${t.user.email})` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setEditingClass(null)}
                                    className="rounded-2xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmittingEditClass}
                                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2 text-xs font-black text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmittingEditClass ? (
                                        <>
                                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                            <span>Updating...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-3.5 w-3.5" />
                                            <span>Save Changes</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ================= MODAL: DELETE CLASS ================= */}
            {deletingClass && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-sm rounded-3xl border border-rose-500/30 bg-[#0F172A] p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-black text-white">Delete Class Section?</h3>
                                <p className="text-xs text-rose-300/80">Permanent removal</p>
                            </div>
                        </div>

                        <p className="text-xs text-slate-300">
                            Are you sure you want to delete <span className="font-bold text-white">{deletingClass.name}</span>?
                            {deletingClass.enrollments && deletingClass.enrollments.length > 0 && (
                                <span className="block text-rose-400 mt-1">
                                    Warning: {deletingClass.enrollments.length} enrolled students and all curriculum links in this class will also be removed.
                                </span>
                            )}
                        </p>

                        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                            <button
                                type="button"
                                onClick={() => setDeletingClass(null)}
                                className="rounded-2xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteClass}
                                disabled={isSubmittingDeleteClass}
                                className="inline-flex items-center gap-1.5 rounded-2xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 transition-all cursor-pointer disabled:opacity-50"
                            >
                                {isSubmittingDeleteClass ? (
                                    <>
                                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                        <span>Deleting...</span>
                                    </>
                                ) : (
                                    <>
                                        <Trash2 className="h-3.5 w-3.5" />
                                        <span>Confirm Delete</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ================= MODAL: ASSIGN SUBJECT TO CLASS ================= */}
            {showAssignSubjectModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                                    <BookOpen className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Assign Subject to Class</h3>
                                    <p className="text-xs text-slate-400">Link curriculum course and assign instructor</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowAssignSubjectModal(false)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAssignSubject} className="space-y-4">
                            {/* Class Selector */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <Layers className="h-3.5 w-3.5 text-[#38bdf8]" />
                                    <span>Class Section</span>
                                    <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={assignForm.classId}
                                    onChange={(e) => setAssignForm({ ...assignForm, classId: e.target.value })}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="">Select target class section...</option>
                                    {classes.map((cls) => (
                                        <option key={cls.id} value={cls.id}>
                                            {cls.name} ({cls.academicYear})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Subject Selector */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <BookOpen className="h-3.5 w-3.5 text-[#38bdf8]" />
                                    <span>Curriculum Subject</span>
                                    <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={assignForm.subjectId}
                                    onChange={(e) => setAssignForm({ ...assignForm, subjectId: e.target.value })}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="">Select subject to offer...</option>
                                    {subjects.map((sub) => (
                                        <option key={sub.id} value={sub.id}>
                                            {sub.name} ({sub.code})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Teacher Selector */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <School className="h-3.5 w-3.5 text-[#38bdf8]" />
                                    <span>Appoint Subject Instructor (Teacher)</span>
                                </label>
                                <select
                                    value={assignForm.teacherId}
                                    onChange={(e) => setAssignForm({ ...assignForm, teacherId: e.target.value })}
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="">No instructor appointed yet</option>
                                    {teachers.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {getTeacherName(t)} {t.user?.email ? `(${t.user.email})` : ''}
                                        </option>
                                    ))}
                                </select>
                                <span className="text-[10px] text-slate-500">
                                    Appointing an instructor allows them to record grades and track attendance for this course.
                                </span>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setShowAssignSubjectModal(false)}
                                    className="rounded-2xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmittingAssign}
                                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2 text-xs font-black text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmittingAssign ? (
                                        <>
                                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                            <span>Assigning...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-3.5 w-3.5" />
                                            <span>Confirm Assignment</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ================= MODAL: REASSIGN TEACHER ================= */}
            {reassignTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                                    <School className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Appoint / Change Instructor</h3>
                                    <p className="text-xs text-slate-400">
                                        {reassignTarget.subject?.name} • {reassignTarget.class?.name}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setReassignTarget(null)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleReassignTeacher} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300">Select Instructor</label>
                                <select
                                    value={newTeacherId}
                                    onChange={(e) => setNewTeacherId(e.target.value)}
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="">Unassigned (No teacher)</option>
                                    {teachers.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {getTeacherName(t)} {t.user?.email ? `(${t.user.email})` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setReassignTarget(null)}
                                    className="rounded-2xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmittingReassign}
                                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2 text-xs font-black text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmittingReassign ? (
                                        <>
                                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                            <span>Updating...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-3.5 w-3.5" />
                                            <span>Update Assignment</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ================= MODAL: UNASSIGN SUBJECT ================= */}
            {unassignTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-sm rounded-3xl border border-rose-500/30 bg-[#0F172A] p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-black text-white">Unassign Subject?</h3>
                                <p className="text-xs text-rose-300/80">Remove course from class</p>
                            </div>
                        </div>

                        <p className="text-xs text-slate-300">
                            Are you sure you want to remove <span className="font-bold text-white">{unassignTarget.subject?.name}</span> from <span className="font-bold text-sky-400">{unassignTarget.class?.name}</span>?
                        </p>

                        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                            <button
                                type="button"
                                onClick={() => setUnassignTarget(null)}
                                className="rounded-2xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleUnassignSubject}
                                disabled={isSubmittingUnassign}
                                className="inline-flex items-center gap-1.5 rounded-2xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 transition-all cursor-pointer disabled:opacity-50"
                            >
                                {isSubmittingUnassign ? (
                                    <>
                                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                        <span>Removing...</span>
                                    </>
                                ) : (
                                    <>
                                        <Trash2 className="h-3.5 w-3.5" />
                                        <span>Confirm Removal</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ================= MODAL: CLASS DETAILS & ROSTER ================= */}
            {selectedClassDetails && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-6 animate-in zoom-in-95 duration-200 [scrollbar-width:none]">
                        {/* Header */}
                        <div className="flex items-start justify-between pb-4 border-b border-slate-800">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-400 ring-1 ring-sky-500/30">
                                        {selectedClassDetails.academicYear}
                                    </span>
                                    <span className="text-xs text-slate-400 font-semibold">
                                        Homeroom: <strong className="text-white">{getTeacherName(selectedClassDetails.teacher)}</strong>
                                    </span>
                                </div>
                                <h2 className="text-xl font-black text-white mt-1">
                                    {selectedClassDetails.name}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedClassDetails(null)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Section 1: Assigned Subjects */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                                    <BookOpen className="h-4 w-4 text-purple-400" />
                                    <span>Curriculum Subjects Taught ({selectedClassDetails.classSubjects?.length || 0})</span>
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAssignForm({ classId: selectedClassDetails.id, subjectId: '', teacherId: '' });
                                        setShowAssignSubjectModal(true);
                                    }}
                                    className="text-xs font-bold text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                    <Plus className="h-3 w-3" />
                                    <span>Add Subject</span>
                                </button>
                            </div>

                            <div className="space-y-2">
                                {selectedClassDetails.classSubjects && selectedClassDetails.classSubjects.length > 0 ? (
                                    selectedClassDetails.classSubjects.map((cs) => (
                                        <div
                                            key={cs.id}
                                            className="flex items-center justify-between p-3 rounded-2xl border border-slate-800 bg-[#080C14]"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <span className="font-mono text-xs font-bold text-sky-400 bg-sky-950/40 border border-sky-800/40 px-2 py-0.5 rounded-lg">
                                                    {cs.subject?.code || 'SUB'}
                                                </span>
                                                <div>
                                                    <span className="text-xs font-bold text-white block">
                                                        {cs.subject?.name}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                                                        <School className="h-3 w-3 text-emerald-400" />
                                                        <span>Instructor: {getTeacherName(cs.teacher)}</span>
                                                    </span>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setReassignTarget(cs);
                                                    setNewTeacherId(cs.teacherId || '');
                                                }}
                                                className="text-[11px] font-bold text-slate-400 hover:text-white underline cursor-pointer"
                                            >
                                                Change Instructor
                                            </button>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-xs text-slate-500 italic p-3 rounded-2xl border border-slate-800 bg-[#080C14]">
                                        No subjects assigned to this classroom section yet.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Section 2: Enrolled Students */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                                    <Users className="h-4 w-4 text-sky-400" />
                                    <span>Enrolled Student Roster ({selectedClassDetails.enrollments?.length || 0})</span>
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setShowQuickEnrollModal(true)}
                                    className="text-xs font-bold text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                    <Plus className="h-3 w-3" />
                                    <span>Enroll Student</span>
                                </button>
                            </div>

                            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                {selectedClassDetails.enrollments && selectedClassDetails.enrollments.length > 0 ? (
                                    selectedClassDetails.enrollments.map((enr) => {
                                        const st = enr.student;
                                        return (
                                            <div
                                                key={enr.id}
                                                className="flex items-center justify-between p-3 rounded-2xl border border-slate-800 bg-[#080C14]"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F3B66] text-white font-bold text-xs">
                                                        {st?.firstName?.[0]}
                                                        {st?.lastName?.[0]}
                                                    </div>
                                                    <div>
                                                        <span className="text-xs font-bold text-white block">
                                                            {st?.firstName} {st?.lastName}
                                                        </span>
                                                        <span className="font-mono text-[10px] text-slate-400">
                                                            {st?.studentCode}
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] text-slate-500">
                                                    Enrolled {new Date(enr.enrolledAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <p className="text-xs text-slate-500 italic p-3 rounded-2xl border border-slate-800 bg-[#080C14]">
                                        No students enrolled in this section yet. Click "Enroll Student" above.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                            <Link
                                href="/enrollments"
                                className="text-xs font-bold text-sky-400 hover:underline flex items-center gap-1"
                            >
                                <span>Go to full enrollment manager &rarr;</span>
                            </Link>
                            <button
                                type="button"
                                onClick={() => setSelectedClassDetails(null)}
                                className="rounded-2xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                            >
                                Close Roster
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ================= MODAL: QUICK ENROLL STUDENT INTO CLASS ================= */}
            {showQuickEnrollModal && selectedClassDetails && (
                <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                                    <UserCheck className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Enroll in {selectedClassDetails.name}</h3>
                                    <p className="text-xs text-slate-400">Add a student learner to this section</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowQuickEnrollModal(false)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleQuickEnroll} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300">Select Student</label>
                                <select
                                    value={quickEnrollStudentId}
                                    onChange={(e) => setQuickEnrollStudentId(e.target.value)}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="">Select an enrolled student candidate...</option>
                                    {students.map((st) => (
                                        <option key={st.id} value={st.id}>
                                            {st.firstName} {st.lastName} ({st.studentCode})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setShowQuickEnrollModal(false)}
                                    className="rounded-2xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmittingQuickEnroll}
                                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2 text-xs font-black text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmittingQuickEnroll ? (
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
        </div>
    );
}
