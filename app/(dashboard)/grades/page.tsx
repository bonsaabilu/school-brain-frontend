"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
    Award,
    Search,
    Plus,
    RefreshCw,
    Edit3,
    Trash2,
    BookOpen,
    School,
    Layers,
    X,
    Check,
    AlertTriangle,
    GraduationCap,
    ChevronLeft,
    ChevronRight,
    Filter,
    TrendingUp,
    ShieldAlert,
    CheckCircle2,
    Clock,
    FileSpreadsheet,
    Download
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';

export interface StudentOption {
    id: string;
    studentCode: string;
    firstName: string;
    lastName: string;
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
            }>;
        };
    }>;
}

export interface ClassSubjectOption {
    id: string;
    classId: string;
    subjectId: string;
    teacherId?: string;
    class?: {
        id: string;
        name: string;
        academicYear?: string;
    };
    subject?: {
        id: string;
        name: string;
        code: string;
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

export interface GradeRecord {
    id: string;
    studentId: string;
    classSubjectId: string;
    score: number;
    maxScore: number;
    term: string;
    teacherId?: string;
    createdAt: string;
    updatedAt?: string;
    student?: StudentOption;
    classSubject?: ClassSubjectOption;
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

export default function GradesPage() {
    const [grades, setGrades] = useState<GradeRecord[]>([]);
    const [students, setStudents] = useState<StudentOption[]>([]);
    const [classSubjects, setClassSubjects] = useState<ClassSubjectOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Filters & Pagination
    const [searchQuery, setSearchQuery] = useState('');
    const [termFilter, setTermFilter] = useState('ALL');
    const [classSubjectFilter, setClassSubjectFilter] = useState('ALL');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Create Grade Modal State
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createFormData, setCreateFormData] = useState({
        studentId: '',
        classSubjectId: '',
        term: 'TERM1',
        score: '',
        maxScore: '100',
    });
    const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);

    // Selected student and connected subjects for Create Modal
    const selectedStudentForCreate = useMemo(() => {
        return students.find((s) => s.id === createFormData.studentId);
    }, [students, createFormData.studentId]);

    const availableClassSubjectsForStudent = useMemo(() => {
        if (!selectedStudentForCreate) return classSubjects;
        const enrolledClassIds = new Set(
            selectedStudentForCreate.enrollments?.map((e: any) => e.classId || e.class?.id).filter(Boolean)
        );
        if (enrolledClassIds.size === 0) return [];
        return classSubjects.filter((cs) => cs.classId && enrolledClassIds.has(cs.classId));
    }, [classSubjects, selectedStudentForCreate]);

    // Edit Grade Modal State
    const [editingGrade, setEditingGrade] = useState<GradeRecord | null>(null);
    const [editFormData, setEditFormData] = useState({
        term: 'TERM1',
        score: '',
        maxScore: '100',
    });
    const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

    // Delete Grade Modal State
    const [deletingGrade, setDeletingGrade] = useState<GradeRecord | null>(null);
    const [isSubmittingDelete, setIsSubmittingDelete] = useState(false);

    // Load Data
    const loadData = useCallback(async (showToast = false) => {
        try {
            setIsRefreshing(true);
            const [gradesData, studentsData, csData] = await Promise.all([
                fetchApi<GradeRecord[]>('/grades'),
                fetchApi<StudentOption[]>('/students').catch(() => []),
                fetchApi<ClassSubjectOption[]>('/class-subjects').catch(() => []),
            ]);

            if (Array.isArray(gradesData)) {
                setGrades(gradesData);
            }
            if (Array.isArray(studentsData)) {
                setStudents(studentsData);
            }
            if (Array.isArray(csData)) {
                setClassSubjects(csData);
            }

            if (showToast) {
                toast.success('Grade records synchronized.');
            }
        } catch (error: any) {
            console.error('Failed to load grades data:', error);
            toast.error(error.message || 'Failed to load grades.');
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Handle Create Grade
    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        const scoreNum = parseFloat(createFormData.score);
        const maxScoreNum = parseFloat(createFormData.maxScore);

        if (!createFormData.studentId || !createFormData.classSubjectId) {
            toast.error('Please select a student and class subject.');
            return;
        }

        if (isNaN(scoreNum) || isNaN(maxScoreNum) || maxScoreNum <= 0) {
            toast.error('Please provide valid positive score numbers.');
            return;
        }

        if (scoreNum > maxScoreNum) {
            toast.error(`Score (${scoreNum}) cannot exceed Max Score (${maxScoreNum}).`);
            return;
        }

        try {
            setIsSubmittingCreate(true);
            await fetchApi('/grades', {
                method: 'POST',
                body: JSON.stringify({
                    studentId: createFormData.studentId,
                    classSubjectId: createFormData.classSubjectId,
                    term: createFormData.term,
                    score: scoreNum,
                    maxScore: maxScoreNum,
                }),
            });
            toast.success('Grade recorded successfully.');
            setShowCreateModal(false);
            setCreateFormData({
                studentId: '',
                classSubjectId: '',
                term: 'TERM1',
                score: '',
                maxScore: '100',
            });
            await loadData();
        } catch (error: any) {
            console.error('Failed to record grade:', error);
            toast.error(error.message || 'Failed to record grade.');
        } finally {
            setIsSubmittingCreate(false);
        }
    };

    // Handle Edit Grade
    const openEditModal = (grade: GradeRecord) => {
        setEditingGrade(grade);
        setEditFormData({
            term: grade.term,
            score: grade.score.toString(),
            maxScore: grade.maxScore.toString(),
        });
    };

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingGrade) return;

        const scoreNum = parseFloat(editFormData.score);
        const maxScoreNum = parseFloat(editFormData.maxScore);

        if (isNaN(scoreNum) || isNaN(maxScoreNum) || maxScoreNum <= 0) {
            toast.error('Please provide valid positive numbers.');
            return;
        }

        if (scoreNum > maxScoreNum) {
            toast.error(`Score (${scoreNum}) cannot exceed Max Score (${maxScoreNum}).`);
            return;
        }

        try {
            setIsSubmittingEdit(true);
            await fetchApi(`/grades/${editingGrade.id}`, {
                method: 'PATCH',
                body: JSON.stringify({
                    term: editFormData.term,
                    score: scoreNum,
                    maxScore: maxScoreNum,
                }),
            });
            toast.success('Grade updated successfully.');
            setEditingGrade(null);
            await loadData();
        } catch (error: any) {
            console.error('Failed to update grade:', error);
            toast.error(error.message || 'Failed to update grade.');
        } finally {
            setIsSubmittingEdit(false);
        }
    };

    // Handle Delete Grade
    const handleDelete = async () => {
        if (!deletingGrade) return;
        try {
            setIsSubmittingDelete(true);
            await fetchApi(`/grades/${deletingGrade.id}`, {
                method: 'DELETE',
            });
            toast.success('Grade entry deleted.');
            setDeletingGrade(null);
            await loadData();
        } catch (error: any) {
            console.error('Failed to delete grade:', error);
            toast.error(error.message || 'Failed to delete grade entry.');
        } finally {
            setIsSubmittingDelete(false);
        }
    };

    // Helper to calculate Grade Letter & Color
    const getGradeDetails = (score: number, maxScore: number) => {
        const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
        if (pct >= 90) return { letter: 'A+', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30', label: 'Distinction' };
        if (pct >= 80) return { letter: 'A', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30', label: 'Superior' };
        if (pct >= 70) return { letter: 'B', color: 'text-sky-400 bg-sky-500/10 border-sky-500/30', label: 'Proficient' };
        if (pct >= 60) return { letter: 'C', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30', label: 'Competent' };
        if (pct >= 50) return { letter: 'D', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30', label: 'Passing' };
        return { letter: 'F', color: 'text-rose-400 bg-rose-500/10 border-rose-500/30', label: 'Remedial Required' };
    };

    // Filtered grades
    const filteredGrades = useMemo(() => {
        return grades.filter((g) => {
            const query = searchQuery.toLowerCase().trim();
            const studentName = `${g.student?.firstName || ''} ${g.student?.lastName || ''}`.toLowerCase();
            const studentCode = (g.student?.studentCode || '').toLowerCase();
            const subjectName = (g.classSubject?.subject?.name || '').toLowerCase();
            const subjectCode = (g.classSubject?.subject?.code || '').toLowerCase();
            const className = (g.classSubject?.class?.name || '').toLowerCase();

            const matchesSearch =
                !query ||
                studentName.includes(query) ||
                studentCode.includes(query) ||
                subjectName.includes(query) ||
                subjectCode.includes(query) ||
                className.includes(query);

            const matchesTerm = termFilter === 'ALL' || g.term === termFilter;
            const matchesClassSubject =
                classSubjectFilter === 'ALL' || g.classSubjectId === classSubjectFilter;

            return matchesSearch && matchesTerm && matchesClassSubject;
        });
    }, [grades, searchQuery, termFilter, classSubjectFilter]);

    // Pagination
    const totalPages = Math.max(1, Math.ceil(filteredGrades.length / pageSize));
    const paginatedGrades = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredGrades.slice(start, start + pageSize);
    }, [filteredGrades, currentPage, pageSize]);

    // Computed Stats
    const totalGradesCount = grades.length;
    const averagePercentage =
        grades.length > 0
            ? (
                  grades.reduce((acc, g) => acc + (g.maxScore > 0 ? (g.score / g.maxScore) * 100 : 0), 0) /
                  grades.length
              ).toFixed(1)
            : '0.0';

    const passingCount = grades.filter((g) => g.maxScore > 0 && g.score / g.maxScore >= 0.5).length;
    const passingRate =
        grades.length > 0 ? Math.round((passingCount / grades.length) * 100) : 100;

    const honorsCount = grades.filter((g) => g.maxScore > 0 && (g.score / g.maxScore) >= 0.85).length;

    return (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20">
            {/* Header Banner */}
            <div className="rounded-3xl border border-slate-800/80 bg-[#0F172A]/90 p-5 sm:p-6 shadow-xl backdrop-blur-xl">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md ring-1 ring-white/10">
                                <Award className="h-5 w-5" />
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                                    Academic Grades &amp; Marks Registry
                                </h1>
                                <p className="text-xs sm:text-sm text-slate-400">
                                    Record exam scores, track student progress curves, and manage academic term assessments.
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
                            onClick={() => setShowCreateModal(true)}
                            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-4 py-2 text-xs font-black text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Enter Grade</span>
                        </button>
                    </div>
                </div>

                {/* Filters Row */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
                    {/* Search Input */}
                    <div className="sm:col-span-2 relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setCurrentPage(1);
                            }}
                            placeholder="Search by student name, code, subject, or class..."
                            className="w-full rounded-2xl border border-slate-800 bg-[#080C14] pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                        />
                    </div>

                    {/* Term Selector */}
                    <div>
                        <select
                            value={termFilter}
                            onChange={(e) => {
                                setTermFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                        >
                            <option value="ALL">All Assessment Terms</option>
                            <option value="TERM1">Term 1</option>
                            <option value="TERM2">Term 2</option>
                            <option value="TERM3">Term 3</option>
                            <option value="MIDTERM">Midterm Exam</option>
                            <option value="FINAL">Final Exam</option>
                        </select>
                    </div>

                    {/* Class Subject Filter */}
                    <div>
                        <select
                            value={classSubjectFilter}
                            onChange={(e) => {
                                setClassSubjectFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                        >
                            <option value="ALL">All Subjects &amp; Classes</option>
                            {classSubjects.map((cs) => (
                                <option key={cs.id} value={cs.id}>
                                    {cs.class?.name} - {cs.subject?.name}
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
                            Grades Recorded
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                            <Award className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : totalGradesCount}
                    </div>
                    <span className="text-[11px] font-semibold text-sky-400 mt-1 block">
                        Official Gradebook Entries
                    </span>
                </div>

                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Class Average
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                            <TrendingUp className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : `${averagePercentage}%`}
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-400 mt-1 block">
                        Institutional Mean Score
                    </span>
                </div>

                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Passing Rate
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                            <CheckCircle2 className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : `${passingRate}%`}
                    </div>
                    <span className="text-[11px] font-semibold text-indigo-400 mt-1 block">
                        Scores &ge; 50% Threshold
                    </span>
                </div>

                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Honor Marks
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                            <GraduationCap className="h-4 w-4" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                        {loading ? '...' : honorsCount}
                    </div>
                    <span className="text-[11px] font-semibold text-amber-400 mt-1 block">
                        Excellence (&ge; 85%) Entries
                    </span>
                </div>
            </div>

            {/* Grades Table */}
            <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 shadow-2xl backdrop-blur-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-sm font-black text-white">Assessment Records Roster</h2>
                        <p className="text-xs text-slate-400">Student marks, letter grades, and assessment weights</p>
                    </div>
                    <span className="text-xs font-mono text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-700/60">
                        {filteredGrades.length} of {grades.length} Entries
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                        <thead className="border-b border-slate-800/80 bg-slate-900/60 text-[10px] uppercase tracking-wider text-slate-400">
                            <tr>
                                <th className="px-6 py-3.5 font-extrabold">Student</th>
                                <th className="px-6 py-3.5 font-extrabold">Subject &amp; Class</th>
                                <th className="px-6 py-3.5 font-extrabold">Instructor</th>
                                <th className="px-6 py-3.5 font-extrabold">Term</th>
                                <th className="px-6 py-3.5 font-extrabold">Score / Max</th>
                                <th className="px-6 py-3.5 font-extrabold">Performance</th>
                                <th className="px-6 py-3.5 font-extrabold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <RefreshCw className="h-6 w-6 animate-spin text-[#38bdf8]" />
                                            <span>Loading academic grades...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedGrades.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <Award className="h-8 w-8 text-slate-600" />
                                            <span className="font-bold text-slate-300">No grades match criteria</span>
                                            <span className="text-xs text-slate-500">
                                                {searchQuery || termFilter !== 'ALL' || classSubjectFilter !== 'ALL'
                                                    ? 'Try resetting the search filters'
                                                    : 'Click "Enter Grade" to record your first student marks.'}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                paginatedGrades.map((grade) => {
                                    const st = grade.student;
                                    const studentName = st
                                        ? `${st.firstName} ${st.lastName}`.trim()
                                        : 'Unknown Student';
                                    const initials = st
                                        ? `${st.firstName?.[0] || ''}${st.lastName?.[0] || ''}`.toUpperCase()
                                        : 'ST';

                                    const subjectName =
                                        grade.classSubject?.subject?.name || 'Academic Course';
                                    const subjectCode =
                                        grade.classSubject?.subject?.code || 'SUB';
                                    const className =
                                        grade.classSubject?.class?.name || 'Class';

                                    const t = grade.teacher || grade.classSubject?.teacher;
                                    const teacherName = t
                                        ? t.firstName || t.user?.firstName
                                            ? `${t.firstName || t.user?.firstName} ${t.lastName || t.user?.lastName || ''}`.trim()
                                            : 'Faculty'
                                        : 'Faculty';

                                    const pct =
                                        grade.maxScore > 0
                                            ? Math.round((grade.score / grade.maxScore) * 100)
                                            : 0;
                                    const details = getGradeDetails(grade.score, grade.maxScore);

                                    return (
                                        <tr
                                            key={grade.id}
                                            className="hover:bg-slate-800/30 transition-colors group"
                                        >
                                            {/* Student */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white font-black text-xs shadow-sm">
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-white block group-hover:text-[#38bdf8] transition-colors">
                                                            {studentName}
                                                        </span>
                                                        <span className="font-mono text-[10px] text-slate-500">
                                                            {st?.studentCode || 'N/A'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Subject & Class */}
                                            <td className="px-6 py-4">
                                                <div className="space-y-0.5">
                                                    <div className="flex items-center gap-1.5 font-bold text-white">
                                                        <span className="font-mono text-[10px] text-sky-400 bg-sky-950/40 px-1.5 py-0.5 rounded border border-sky-800/40">
                                                            {subjectCode}
                                                        </span>
                                                        <span className="truncate max-w-[160px]">{subjectName}</span>
                                                    </div>
                                                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                                                        <Layers className="h-3 w-3 text-purple-400" />
                                                        <span>{className}</span>
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Instructor */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-1.5 text-slate-300">
                                                    <School className="h-3.5 w-3.5 text-emerald-400" />
                                                    <span>{teacherName}</span>
                                                </div>
                                            </td>

                                            {/* Term */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-800/80 border border-slate-700/60 px-2.5 py-1 text-[11px] font-bold text-slate-300">
                                                    <Clock className="h-3 w-3 text-amber-400" />
                                                    <span>{grade.term}</span>
                                                </span>
                                            </td>

                                            {/* Score / Max */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm font-black text-white">
                                                            {grade.score}
                                                        </span>
                                                        <span className="text-xs text-slate-500">
                                                            / {grade.maxScore}
                                                        </span>
                                                        <span className="text-xs font-bold text-slate-400 font-mono">
                                                            ({pct}%)
                                                        </span>
                                                    </div>
                                                    <div className="w-28 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${
                                                                pct >= 85
                                                                    ? 'bg-emerald-500'
                                                                    : pct >= 70
                                                                    ? 'bg-sky-500'
                                                                    : pct >= 50
                                                                    ? 'bg-amber-500'
                                                                    : 'bg-rose-500'
                                                            }`}
                                                            style={{ width: `${Math.min(100, pct)}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Performance Badge */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`inline-flex items-center justify-center h-7 w-7 rounded-xl border font-black text-xs ${details.color}`}
                                                    >
                                                        {details.letter}
                                                    </span>
                                                    <span className="text-[11px] font-medium text-slate-400">
                                                        {details.label}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(grade)}
                                                        title="Edit Grade"
                                                        className="p-1.5 rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-sky-400 hover:border-slate-700 transition-all cursor-pointer"
                                                    >
                                                        <Edit3 className="h-3.5 w-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeletingGrade(grade)}
                                                        title="Delete Grade"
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

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800/80 bg-slate-900/30">
                        <span className="text-xs text-slate-400">
                            Page <span className="font-bold text-white">{currentPage}</span> of{' '}
                            <span className="font-bold text-white">{totalPages}</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-40 transition-all cursor-pointer"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-40 transition-all cursor-pointer"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* ================= RECORD GRADE MODAL ================= */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                                    <Award className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Record Student Grade</h3>
                                    <p className="text-xs text-slate-400">Log marks for an assessment period</p>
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
                            {/* Student Picker */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <GraduationCap className="h-3.5 w-3.5 text-[#38bdf8]" />
                                    <span>Student</span>
                                    <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={createFormData.studentId}
                                    onChange={(e) => {
                                        setCreateFormData({
                                            ...createFormData,
                                            studentId: e.target.value,
                                            classSubjectId: '', // Reset subject when student changes
                                        });
                                    }}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="">Select Enrolled Student...</option>
                                    {students.map((st) => (
                                        <option key={st.id} value={st.id}>
                                            {st.firstName} {st.lastName} ({st.studentCode})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Student Class & Connected Subject Status */}
                            {selectedStudentForCreate && (
                                <>
                                    {selectedStudentForCreate.enrollments && selectedStudentForCreate.enrollments.length > 0 ? (
                                        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-3 flex items-center justify-between text-xs animate-in fade-in">
                                            <span className="text-emerald-300 font-bold flex items-center gap-1.5">
                                                <Layers className="h-3.5 w-3.5 text-emerald-400" />
                                                <span>Class: {selectedStudentForCreate.enrollments[0].class?.name}</span>
                                            </span>
                                            <span className="text-[10px] text-emerald-300 font-mono bg-emerald-900/40 border border-emerald-700/50 px-2 py-0.5 rounded-md font-bold">
                                                {availableClassSubjectsForStudent.length} Subjects Connected
                                            </span>
                                        </div>
                                    ) : (
                                        <div className="rounded-2xl border border-amber-500/30 bg-amber-950/30 p-3.5 text-xs text-amber-300 space-y-1.5 animate-in fade-in">
                                            <div className="flex items-center gap-1.5 font-bold">
                                                <AlertTriangle className="h-4 w-4 text-amber-400" />
                                                <span>Student Not Enrolled in Any Class</span>
                                            </div>
                                            <p className="text-[11px] text-amber-200/80">
                                                This student has not been assigned to a class section yet. Students must be enrolled in a class to be connected to subjects.
                                            </p>
                                            <Link
                                                href="/enrollments"
                                                className="inline-flex items-center gap-1 text-sky-400 font-bold underline hover:text-sky-300 pt-0.5"
                                            >
                                                <span>Assign to Class in Enrollments &rarr;</span>
                                            </Link>
                                        </div>
                                    )}
                                </>
                            )}

                            {/* Class Subject Picker */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <BookOpen className="h-3.5 w-3.5 text-[#38bdf8]" />
                                    <span>Connected Class Section &amp; Course Subject</span>
                                    <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={createFormData.classSubjectId}
                                    onChange={(e) => setCreateFormData({ ...createFormData, classSubjectId: e.target.value })}
                                    required
                                    disabled={selectedStudentForCreate && availableClassSubjectsForStudent.length === 0}
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer disabled:opacity-50"
                                >
                                    <option value="">
                                        {selectedStudentForCreate && availableClassSubjectsForStudent.length === 0
                                            ? 'No curriculum subjects connected to this student'
                                            : 'Select Connected Class & Subject...'}
                                    </option>
                                    {availableClassSubjectsForStudent.map((cs) => (
                                        <option key={cs.id} value={cs.id}>
                                            {cs.class?.name} - {cs.subject?.name} ({cs.teacher?.user ? `${cs.teacher.user.firstName} ${cs.teacher.user.lastName}` : 'Assigned Faculty'})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Term Selector */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                    <Clock className="h-3.5 w-3.5 text-[#38bdf8]" />
                                    <span>Assessment Term</span>
                                    <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={createFormData.term}
                                    onChange={(e) => setCreateFormData({ ...createFormData, term: e.target.value })}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="TERM1">Term 1</option>
                                    <option value="TERM2">Term 2</option>
                                    <option value="TERM3">Term 3</option>
                                    <option value="MIDTERM">Midterm Examination</option>
                                    <option value="FINAL">Final Examination</option>
                                </select>
                            </div>

                            {/* Score & Max Score */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                        <span>Earned Score</span>
                                        <span className="text-rose-400">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        value={createFormData.score}
                                        onChange={(e) => setCreateFormData({ ...createFormData, score: e.target.value })}
                                        placeholder="e.g. 88.5"
                                        required
                                        className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-bold text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                                        <span>Max Available Score</span>
                                        <span className="text-rose-400">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="1"
                                        value={createFormData.maxScore}
                                        onChange={(e) => setCreateFormData({ ...createFormData, maxScore: e.target.value })}
                                        placeholder="100"
                                        required
                                        className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-bold text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                                    />
                                </div>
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
                                            <span>Recording...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-3.5 w-3.5" />
                                            <span>Save Grade</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ================= EDIT GRADE MODAL ================= */}
            {editingGrade && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-[#0F172A] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                                    <Edit3 className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Edit Grade Entry</h3>
                                    <p className="text-xs text-slate-400">
                                        {editingGrade.student?.firstName} {editingGrade.student?.lastName}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditingGrade(null)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleEdit} className="space-y-4">
                            {/* Term */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300">Assessment Term</label>
                                <select
                                    value={editFormData.term}
                                    onChange={(e) => setEditFormData({ ...editFormData, term: e.target.value })}
                                    required
                                    className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                                >
                                    <option value="TERM1">Term 1</option>
                                    <option value="TERM2">Term 2</option>
                                    <option value="TERM3">Term 3</option>
                                    <option value="MIDTERM">Midterm Examination</option>
                                    <option value="FINAL">Final Examination</option>
                                </select>
                            </div>

                            {/* Score & Max */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-300">Score</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        value={editFormData.score}
                                        onChange={(e) => setEditFormData({ ...editFormData, score: e.target.value })}
                                        required
                                        className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-300">Max Score</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="1"
                                        value={editFormData.maxScore}
                                        onChange={(e) => setEditFormData({ ...editFormData, maxScore: e.target.value })}
                                        required
                                        className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setEditingGrade(null)}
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
                                            <span>Updating...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-3.5 w-3.5" />
                                            <span>Update Grade</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ================= DELETE GRADE MODAL ================= */}
            {deletingGrade && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-sm rounded-3xl border border-rose-500/30 bg-[#0F172A] p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-black text-white">Delete Grade Entry?</h3>
                                <p className="text-xs text-rose-300/80">Permanent removal</p>
                            </div>
                        </div>

                        <p className="text-xs text-slate-300">
                            Are you sure you want to delete the grade record of <span className="font-bold text-white">{deletingGrade.student?.firstName} {deletingGrade.student?.lastName}</span> ({deletingGrade.score}/{deletingGrade.maxScore}) in <span className="font-bold text-sky-400">{deletingGrade.classSubject?.subject?.name}</span>?
                        </p>

                        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                            <button
                                type="button"
                                onClick={() => setDeletingGrade(null)}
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
