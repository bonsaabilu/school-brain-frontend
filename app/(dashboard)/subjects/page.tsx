"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
    BookOpen,
    Search,
    Plus,
    RefreshCw,
    Edit3,
    Trash2,
    School,
    Layers,
    X,
    Check,
    AlertTriangle,
    Sparkles,
    CalendarCheck,
    GraduationCap,
    Clock,
    UserCheck,
    ExternalLink
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';

export interface ClassSubjectRef {
    id: string;
    classId: string;
    class?: {
        id: string;
        name: string;
        academicYear?: string;
    };
    teacher?: {
        id: string;
        firstName?: string;
        lastName?: string;
        user?: {
            firstName?: string;
            lastName?: string;
        };
    };
}

export interface SubjectRecord {
    id: string;
    name: string;
    code: string;
    createdAt: string;
    updatedAt?: string;
    classSubjects?: ClassSubjectRef[];
}

export interface ClassOptionRef {
    id: string;
    name: string;
    academicYear: string;
}

export interface TeacherOptionRef {
    id: string;
    firstName: string;
    lastName: string;
    user?: {
        firstName?: string;
        lastName?: string;
        email?: string;
    };
}

export default function SubjectsPage() {
    const [subjects, setSubjects] = useState<SubjectRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal States
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createFormData, setCreateFormData] = useState({ name: '', code: '' });
    const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);

    const [editingSubject, setEditingSubject] = useState<SubjectRecord | null>(null);
    const [editFormData, setEditFormData] = useState({ name: '', code: '' });
    const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

    const [deletingSubject, setDeletingSubject] = useState<SubjectRecord | null>(null);
    const [isSubmittingDelete, setIsSubmittingDelete] = useState(false);

    // Assign Subject to Class Modal
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [assignTargetSubject, setAssignTargetSubject] = useState<SubjectRecord | null>(null);
    const [assignForm, setAssignForm] = useState({
        subjectId: '',
        classId: '',
        teacherId: '',
    });
    const [classesList, setClassesList] = useState<ClassOptionRef[]>([]);
    const [teachersList, setTeachersList] = useState<TeacherOptionRef[]>([]);
    const [isSubmittingAssign, setIsSubmittingAssign] = useState(false);

    // Fetch subjects from backend
    const loadSubjects = useCallback(async (showToast = false) => {
        try {
            setIsRefreshing(true);
            const data = await fetchApi<SubjectRecord[]>('/subjects');
            if (Array.isArray(data)) {
                setSubjects(data);
                if (showToast) {
                    toast.success('Curriculum subjects synchronized.');
                }
            }
        } catch (error: any) {
            console.error('Failed to load subjects:', error);
            toast.error(error.message || 'Failed to load subjects.');
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadSubjects();
    }, [loadSubjects]);

    // Handle Create Subject
    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!createFormData.name.trim() || !createFormData.code.trim()) {
            toast.error('Subject name and unique code are required.');
            return;
        }

        try {
            setIsSubmittingCreate(true);
            await fetchApi('/subjects', {
                method: 'POST',
                body: JSON.stringify({
                    name: createFormData.name.trim(),
                    code: createFormData.code.trim().toUpperCase(),
                }),
            });
            toast.success('Subject registered successfully.');
            setShowCreateModal(false);
            setCreateFormData({ name: '', code: '' });
            await loadSubjects();
        } catch (error: any) {
            console.error('Failed to create subject:', error);
            toast.error(error.message || 'Failed to register subject.');
        } finally {
            setIsSubmittingCreate(false);
        }
    };

    // Handle Edit Subject
    const openEditModal = (sub: SubjectRecord) => {
        setEditingSubject(sub);
        setEditFormData({ name: sub.name, code: sub.code });
    };

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingSubject) return;
        if (!editFormData.name.trim() || !editFormData.code.trim()) {
            toast.error('Subject name and unique code are required.');
            return;
        }

        try {
            setIsSubmittingEdit(true);
            await fetchApi(`/subjects/${editingSubject.id}`, {
                method: 'PATCH',
                body: JSON.stringify({
                    name: editFormData.name.trim(),
                    code: editFormData.code.trim().toUpperCase(),
                }),
            });
            toast.success('Subject updated successfully.');
            setEditingSubject(null);
            await loadSubjects();
        } catch (error: any) {
            console.error('Failed to update subject:', error);
            toast.error(error.message || 'Failed to update subject.');
        } finally {
            setIsSubmittingEdit(false);
        }
    };

    // Handle Delete Subject
    const handleDelete = async () => {
        if (!deletingSubject) return;
        try {
            setIsSubmittingDelete(true);
            await fetchApi(`/subjects/${deletingSubject.id}`, {
                method: 'DELETE',
            });
            toast.success('Subject deleted successfully.');
            setDeletingSubject(null);
            await loadSubjects();
        } catch (error: any) {
            console.error('Failed to delete subject:', error);
            toast.error(error.message || 'Failed to delete subject.');
        } finally {
            setIsSubmittingDelete(false);
        }
    };

    // Open Assign Subject Modal
    const openAssignModal = async (sub?: SubjectRecord) => {
        if (sub) {
            setAssignTargetSubject(sub);
            setAssignForm({ subjectId: sub.id, classId: '', teacherId: '' });
        } else {
            setAssignTargetSubject(null);
            setAssignForm({ subjectId: subjects[0]?.id || '', classId: '', teacherId: '' });
        }
        setShowAssignModal(true);

        try {
            const [classesData, teachersData] = await Promise.all([
                fetchApi<ClassOptionRef[]>('/classes').catch(() => []),
                fetchApi<TeacherOptionRef[]>('/teachers').catch(() => []),
            ]);
            if (Array.isArray(classesData)) setClassesList(classesData);
            if (Array.isArray(teachersData)) setTeachersList(teachersData);
        } catch (err) {
            console.error('Failed to load classes or teachers for assignment modal:', err);
        }
    };

    // Handle Assign Subject to Class & Teacher
    const handleAssign = async (e: React.FormEvent) => {
        e.preventDefault();
        const targetSubId = assignTargetSubject ? assignTargetSubject.id : assignForm.subjectId;
        if (!targetSubId || !assignForm.classId) {
            toast.error('Please select both a subject and a class section.');
            return;
        }

        try {
            setIsSubmittingAssign(true);
            await fetchApi('/class-subjects', {
                method: 'POST',
                body: JSON.stringify({
                    classId: assignForm.classId,
                    subjectId: targetSubId,
                    teacherId: assignForm.teacherId || undefined,
                }),
            });
            toast.success('Subject successfully assigned to class section.');
            setShowAssignModal(false);
            setAssignForm({ subjectId: '', classId: '', teacherId: '' });
            await loadSubjects();
        } catch (error: any) {
            console.error('Failed to assign subject:', error);
            toast.error(error.message || 'Failed to assign subject to class section.');
        } finally {
            setIsSubmittingAssign(false);
        }
    };

    // Filtered subjects
    const filteredSubjects = subjects.filter((s) => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return true;
        const nameMatch = s.name.toLowerCase().includes(query);
        const codeMatch = s.code.toLowerCase().includes(query);
        const classMatch = s.classSubjects?.some(
            (cs) =>
                cs.class?.name?.toLowerCase().includes(query) ||
                cs.teacher?.firstName?.toLowerCase().includes(query) ||
                cs.teacher?.lastName?.toLowerCase().includes(query) ||
                cs.teacher?.user?.firstName?.toLowerCase().includes(query)
        );
        return nameMatch || codeMatch || classMatch;
    });

    // Computed summary statistics
    const totalSubjectsCount = subjects.length;
    const totalClassOfferings = subjects.reduce(
        (acc, s) => acc + (s.classSubjects?.length || 0),
        0
    );

    const uniqueTeachers = new Set<string>();
    subjects.forEach((s) => {
        s.classSubjects?.forEach((cs) => {
            if (cs.teacher?.id) uniqueTeachers.add(cs.teacher.id);
        });
    });

    return (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20">
            {/* Header Banner */}
            <div className="rounded-3xl border border-slate-800/80 bg-[#0F172A]/90 p-5 sm:p-6 shadow-xl backdrop-blur-xl">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md ring-1 ring-white/10">
                                <BookOpen className="h-5 w-5" />
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                                    Curriculum &amp; Academic Subjects
                                </h1>
                                <p className="text-xs sm:text-sm text-slate-400">
                                    Manage departmental course modules, subject codes, and assign them to class sections and teachers.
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
                            <span>Classes Hub</span>
                        </Link>

                        <button
                            type="button"
                            onClick={() => openAssignModal()}
                            className="inline-flex items-center gap-1.5 rounded-2xl border border-sky-800/60 bg-sky-950/40 px-3.5 py-2 text-xs font-bold text-sky-300 hover:bg-sky-900/50 transition-all cursor-pointer"
                        >
                            <Layers className="h-3.5 w-3.5 text-sky-400" />
                            <span>Assign to Class</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => loadSubjects(true)}
                            disabled={isRefreshing}
                            className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/80 px-3.5 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer disabled:opacity-50"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-[#38bdf8]' : ''}`} />
                            <span>Sync</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowCreateModal(true)}
                            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-4 py-2 text-xs font-black text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Add Subject</span>
                        </button>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="mt-5 relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search subjects by course name, code, class division, or assigned instructor..."
                        className="w-full rounded-2xl border border-slate-800 bg-[#080C14] pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                    />
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Registered Subjects
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                            <BookOpen className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : totalSubjectsCount}
                    </div>
                    <span className="text-[11px] font-semibold text-sky-400 mt-1 block">
                        Official Academic Courses
                    </span>
                </div>

                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Class Offerings
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                            <Layers className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : totalClassOfferings}
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-400 mt-1 block">
                        Assigned Class &amp; Section Links
                    </span>
                </div>

                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Faculty Instructors
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
                            <School className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : uniqueTeachers.size}
                    </div>
                    <span className="text-[11px] font-semibold text-purple-400 mt-1 block">
                        Educators Teaching Curriculum
                    </span>
                </div>
            </div>

            {/* Subjects Table */}
            <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 shadow-2xl backdrop-blur-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
                    <div>
                        <h2 className="text-sm font-black text-white">Academic Curriculum Catalog</h2>
                        <p className="text-xs text-slate-400">Active subjects and their allocated classrooms</p>
                    </div>
                    <span className="text-xs font-mono text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-700/60">
                        {filteredSubjects.length} of {subjects.length} Subjects
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                        <thead className="border-b border-slate-800/80 bg-slate-900/60 text-[10px] uppercase tracking-wider text-slate-400">
                            <tr>
                                <th className="px-6 py-3.5 font-extrabold">Code</th>
                                <th className="px-6 py-3.5 font-extrabold">Subject Name</th>
                                <th className="px-6 py-3.5 font-extrabold">Allocated Classes</th>
                                <th className="px-6 py-3.5 font-extrabold">Faculty Instructors</th>
                                <th className="px-6 py-3.5 font-extrabold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <RefreshCw className="h-6 w-6 animate-spin text-[#38bdf8]" />
                                            <span>Loading curriculum subjects...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredSubjects.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <BookOpen className="h-8 w-8 text-slate-600" />
                                            <span className="font-bold text-slate-300">No subjects found</span>
                                            <span className="text-xs text-slate-500">
                                                {searchQuery
                                                    ? 'Try adjusting your search criteria'
                                                    : 'Click "Add Subject" to register your first curriculum course.'}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredSubjects.map((sub) => {
                                    return (
                                        <tr
                                            key={sub.id}
                                            className="hover:bg-slate-800/30 transition-colors group"
                                        >
                                            {/* Code */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1 font-mono font-bold text-sky-400 bg-sky-950/50 border border-sky-800/40 px-2.5 py-1 rounded-xl">
                                                    {sub.code}
                                                </span>
                                            </td>

                                            {/* Name */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white font-black text-xs shadow-sm">
                                                        {sub.name.slice(0, 2).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-white block group-hover:text-[#38bdf8] transition-colors">
                                                            {sub.name}
                                                        </span>
                                                        <span className="text-[10px] text-slate-500">
                                                            Registered {new Date(sub.createdAt).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Class Allocations */}
                                            <td className="px-6 py-4">
                                                {sub.classSubjects && sub.classSubjects.length > 0 ? (
                                                    <div className="flex flex-wrap gap-1.5 max-w-xs">
                                                        {sub.classSubjects.map((cs) => (
                                                            <span
                                                                key={cs.id}
                                                                className="inline-flex items-center gap-1 rounded-lg bg-slate-800/80 border border-slate-700/60 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                                                            >
                                                                <Layers className="h-3 w-3 text-sky-400" />
                                                                <span>{cs.class?.name || 'Class Section'}</span>
                                                            </span>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[11px] text-slate-500 italic">
                                                            No classes assigned
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => openAssignModal(sub)}
                                                            className="text-[10px] font-bold text-sky-400 hover:underline cursor-pointer"
                                                        >
                                                            + Assign
                                                        </button>
                                                    </div>
                                                )}
                                            </td>

                                            {/* Assigned Faculty */}
                                            <td className="px-6 py-4">
                                                {sub.classSubjects && sub.classSubjects.length > 0 ? (
                                                    <div className="space-y-1">
                                                        {sub.classSubjects.slice(0, 2).map((cs) => {
                                                            const t = cs.teacher;
                                                            const name =
                                                                t?.firstName || t?.user?.firstName
                                                                    ? `${t?.firstName || t?.user?.firstName} ${t?.lastName || t?.user?.lastName || ''}`.trim()
                                                                    : 'Faculty Member';
                                                            return (
                                                                <div
                                                                    key={cs.id}
                                                                    className="flex items-center gap-1.5 text-[11px] text-slate-300"
                                                                >
                                                                    <School className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                                                                    <span className="truncate">{name}</span>
                                                                </div>
                                                            );
                                                        })}
                                                        {sub.classSubjects.length > 2 && (
                                                            <span className="text-[10px] text-slate-500 font-medium block">
                                                                +{sub.classSubjects.length - 2} more instructors
                                                            </span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-[11px] text-slate-500 italic">
                                                        Unassigned
                                                    </span>
                                                )}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openAssignModal(sub)}
                                                        title="Assign this Subject to Class"
                                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-sky-900/60 bg-sky-950/40 text-sky-300 hover:bg-sky-900/60 hover:text-white transition-all text-xs font-bold cursor-pointer"
                                                    >
                                                        <Plus className="h-3 w-3" />
                                                        <span className="hidden sm:inline">Assign Class</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(sub)}
                                                        title="Edit Subject"
                                                        className="p-1.5 rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-sky-400 hover:border-slate-700 transition-all cursor-pointer"
                                                    >
                                                        <Edit3 className="h-3.5 w-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeletingSubject(sub)}
                                                        title="Delete Subject"
                                                        className="p-1.5 rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30 transition-all cursor-pointer"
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

            {/* ================= CREATE SUBJECT MODAL ================= */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                                    <BookOpen className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Add Curriculum Subject</h3>
                                    <p className="text-xs text-slate-400">Register a new academic course offering</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowCreateModal(false)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreate} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <span>Subject Code</span>
                                    <span className="text-rose-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={createFormData.code}
                                    onChange={(e) => setCreateFormData({ ...createFormData, code: e.target.value })}
                                    placeholder="e.g. MATH-401, BIO-201"
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-mono uppercase text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                                />
                                <span className="text-[10px] text-slate-500">Must be a unique identifier across all curriculum courses.</span>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <span>Subject Title / Course Name</span>
                                    <span className="text-rose-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={createFormData.name}
                                    onChange={(e) => setCreateFormData({ ...createFormData, name: e.target.value })}
                                    placeholder="e.g. Advanced Calculus & Analytic Geometry"
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="rounded-2xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmittingCreate}
                                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2 text-xs font-black text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmittingCreate ? (
                                        <>
                                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                            <span>Registering...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-3.5 w-3.5" />
                                            <span>Register Subject</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ================= EDIT SUBJECT MODAL ================= */}
            {editingSubject && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                                    <Edit3 className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Modify Subject</h3>
                                    <p className="text-xs text-slate-400">Update curriculum course information</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditingSubject(null)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleEdit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <span>Subject Code</span>
                                    <span className="text-rose-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={editFormData.code}
                                    onChange={(e) => setEditFormData({ ...editFormData, code: e.target.value })}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-mono uppercase text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <span>Course Name</span>
                                    <span className="text-rose-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={editFormData.name}
                                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setEditingSubject(null)}
                                    className="rounded-2xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmittingEdit}
                                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2 text-xs font-black text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmittingEdit ? (
                                        <>
                                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                            <span>Saving...</span>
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

            {/* ================= ASSIGN SUBJECT TO CLASS MODAL ================= */}
            {showAssignModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                                    <Layers className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Assign Subject to Class Section</h3>
                                    <p className="text-xs text-slate-400">Link curriculum subject to class and designate an instructor</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowAssignModal(false)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAssign} className="space-y-4">
                            {/* Target Subject */}
                            {assignTargetSubject ? (
                                <div className="rounded-2xl border border-sky-900/40 bg-sky-950/20 p-3.5 flex items-center justify-between">
                                    <div>
                                        <span className="text-[10px] uppercase font-bold text-sky-400 block">Selected Subject</span>
                                        <span className="text-sm font-black text-white">{assignTargetSubject.name}</span>
                                    </div>
                                    <span className="font-mono text-xs font-bold text-sky-300 bg-sky-900/60 border border-sky-800/60 px-2.5 py-1 rounded-xl">
                                        {assignTargetSubject.code}
                                    </span>
                                </div>
                            ) : (
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                        <BookOpen className="h-3.5 w-3.5 text-[#38bdf8]" />
                                        <span>Select Subject</span>
                                        <span className="text-rose-400">*</span>
                                    </label>
                                    <select
                                        value={assignForm.subjectId}
                                        onChange={(e) => setAssignForm({ ...assignForm, subjectId: e.target.value })}
                                        required
                                        className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                    >
                                        <option value="">Select curriculum subject...</option>
                                        {subjects.map((sub) => (
                                            <option key={sub.id} value={sub.id}>
                                                {sub.code} - {sub.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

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
                                    {classesList.map((cls) => (
                                        <option key={cls.id} value={cls.id}>
                                            {cls.name} ({cls.academicYear})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Teacher Selector */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <School className="h-3.5 w-3.5 text-emerald-400" />
                                    <span>Assigned Instructor (Optional)</span>
                                </label>
                                <select
                                    value={assignForm.teacherId}
                                    onChange={(e) => setAssignForm({ ...assignForm, teacherId: e.target.value })}
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="">No instructor appointed yet</option>
                                    {teachersList.map((t) => {
                                        const name =
                                            t.firstName || t.user?.firstName
                                                ? `${t.firstName || t.user?.firstName} ${t.lastName || t.user?.lastName || ''}`.trim()
                                                : 'Faculty Member';
                                        return (
                                            <option key={t.id} value={t.id}>
                                                {name}
                                            </option>
                                        );
                                    })}
                                </select>
                                <span className="text-[10px] text-slate-500">
                                    Assigning a teacher designates who enters marks and records subject attendance.
                                </span>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setShowAssignModal(false)}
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

            {/* ================= DELETE SUBJECT MODAL ================= */}
            {deletingSubject && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-sm rounded-3xl border border-rose-500/30 bg-[#0F172A] p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-black text-white">Delete Subject?</h3>
                                <p className="text-xs text-rose-300/80">Permanent curriculum removal</p>
                            </div>
                        </div>

                        <p className="text-xs text-slate-300">
                            Are you sure you want to delete <span className="font-bold text-white">{deletingSubject.name}</span> ({deletingSubject.code})?
                            This will also remove all class subject assignments, related grades, and records.
                        </p>

                        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                            <button
                                type="button"
                                onClick={() => setDeletingSubject(null)}
                                className="rounded-2xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={isSubmittingDelete}
                                className="inline-flex items-center gap-1.5 rounded-2xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 transition-all cursor-pointer disabled:opacity-50"
                            >
                                {isSubmittingDelete ? (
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
        </div>
    );
}
