"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Award,
    Save,
    CheckCircle2,
    Loader2,
    BookOpen,
    Percent,
    TrendingUp,
    Search,
    Filter,
    Plus,
    RefreshCw,
    Edit3,
    Trash2,
    ChevronLeft,
    ChevronRight,
    X,
    Check,
    Layers,
    FileSpreadsheet,
    AlertTriangle,
    ShieldAlert,
    Clock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';
import { AssignedClassSubject } from './TeacherClassesGrid';

export interface GradeRecord {
    id: string;
    studentId: string;
    classSubjectId: string;
    score: number;
    maxScore: number;
    term: string;
    teacherId?: string;
    createdAt?: string;
    updatedAt?: string;
    student?: {
        id: string;
        firstName: string;
        lastName: string;
        studentCode?: string;
        phoneNumber?: string;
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
    };
}

interface TeacherGradebookProps {
    classSubjects: AssignedClassSubject[];
    initialClassSubjectId?: string | null;
}

const termsList = [
    "Midterm",
    "Final Exam",
    "Quiz 1",
    "Quiz 2",
    "Assignment 1",
    "Term Assessment",
];

// Helper to compute letter grade, color scheme, and label
export const getGradeDetails = (score: number, maxScore: number) => {
    const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
    if (pct >= 90) return { letter: 'A+', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30', label: 'Distinction' };
    if (pct >= 80) return { letter: 'A', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30', label: 'Superior' };
    if (pct >= 70) return { letter: 'B', color: 'text-sky-400 bg-sky-500/10 border-sky-500/30', label: 'Proficient' };
    if (pct >= 60) return { letter: 'C', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30', label: 'Competent' };
    if (pct >= 50) return { letter: 'D', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30', label: 'Passing' };
    return { letter: 'F', color: 'text-rose-400 bg-rose-500/10 border-rose-500/30', label: 'Remedial Required' };
};

export const TeacherGradebook: React.FC<TeacherGradebookProps> = ({
    classSubjects = [],
    initialClassSubjectId,
}) => {
    // Mode switcher: 'EVALUATIONS' (SuperAdmin history table) vs 'BULK_ENTRY' (Batch spreadsheet sheet)
    const [viewMode, setViewMode] = useState<'EVALUATIONS' | 'BULK_ENTRY'>('EVALUATIONS');

    // Data State
    const [grades, setGrades] = useState<GradeRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Filters for Evaluations View
    const [searchQuery, setSearchQuery] = useState('');
    const [termFilter, setTermFilter] = useState('ALL');
    const [classSubjectFilter, setClassSubjectFilter] = useState<string>('ALL');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Create Grade Modal State
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);
    const [createFormData, setCreateFormData] = useState({
        studentId: '',
        classSubjectId: '',
        term: 'Midterm',
        score: '',
        maxScore: '100',
    });

    // Edit Grade Modal State
    const [editingGrade, setEditingGrade] = useState<GradeRecord | null>(null);
    const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
    const [editFormData, setEditFormData] = useState({
        term: 'Midterm',
        score: '',
        maxScore: '100',
    });

    // Delete Grade Modal State
    const [deletingGrade, setDeletingGrade] = useState<GradeRecord | null>(null);
    const [isSubmittingDelete, setIsSubmittingDelete] = useState(false);

    // Bulk Entry Mode State
    const [bulkClassSubjectId, setBulkClassSubjectId] = useState<string>(
        initialClassSubjectId || classSubjects[0]?.id || ''
    );
    const [bulkTerm, setBulkTerm] = useState<string>('Midterm');
    const [bulkMaxScore, setBulkMaxScore] = useState<number>(100);
    const [studentScores, setStudentScores] = useState<Record<string, { score: number; gradeId?: string }>>({});
    const [loadingBulk, setLoadingBulk] = useState(false);
    const [isSavingBulk, setIsSavingBulk] = useState(false);

    // Sync with initialClassSubjectId
    useEffect(() => {
        if (initialClassSubjectId && classSubjects.some((cs) => cs.id === initialClassSubjectId)) {
            setBulkClassSubjectId(initialClassSubjectId);
            setClassSubjectFilter(initialClassSubjectId);
        } else if (!bulkClassSubjectId && classSubjects.length > 0) {
            setBulkClassSubjectId(classSubjects[0].id);
        }
    }, [initialClassSubjectId, classSubjects]);

    // Assigned class-subject IDs for teacher scoping
    const assignedClassSubjectIds = useMemo(() => {
        return new Set(classSubjects.map((cs) => cs.id));
    }, [classSubjects]);

    // All unique enrolled students across assigned classes
    const allTeacherStudents = useMemo(() => {
        const studentMap = new Map<string, any>();
        classSubjects.forEach((cs) => {
            cs.class?.enrollments?.forEach((e: any) => {
                if (e.student && !studentMap.has(e.student.id)) {
                    studentMap.set(e.student.id, {
                        ...e.student,
                        classId: cs.classId,
                        className: cs.class?.name,
                    });
                }
            });
        });
        return Array.from(studentMap.values());
    }, [classSubjects]);

    // Active bulk section
    const currentBulkClassSubject = useMemo(() => {
        return classSubjects.find((cs) => cs.id === bulkClassSubjectId);
    }, [classSubjects, bulkClassSubjectId]);

    // Enrolled students in bulk section
    const bulkEnrolledStudents = useMemo(() => {
        return currentBulkClassSubject?.class?.enrollments?.map((e) => e.student) || [];
    }, [currentBulkClassSubject]);

    // Load Grades Data
    const loadGrades = useCallback(async (showToast = false) => {
        try {
            setIsRefreshing(true);
            let records: GradeRecord[] = [];

            try {
                const data = await fetchApi<GradeRecord[]>('/grades');
                if (Array.isArray(data)) {
                    records = data.filter((g) => assignedClassSubjectIds.has(g.classSubjectId));
                }
            } catch {
                // Fallback: fetch per classSubject
                const results = await Promise.all(
                    classSubjects.map((cs) =>
                        fetchApi<GradeRecord[]>(`/grades/class-subject/${cs.id}`).catch(() => [])
                    )
                );
                records = results.flat();
            }

            // Sort newest first
            records.sort((a, b) => {
                const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                return dateB - dateA;
            });

            setGrades(records);

            if (showToast) {
                toast.success('Grade records synchronized.');
            }
        } catch (error: any) {
            console.error('Failed to load grades:', error);
            toast.error(error.message || 'Failed to load grade records.');
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    }, [classSubjects, assignedClassSubjectIds]);

    // Load bulk term scores
    const loadBulkScores = useCallback(async () => {
        if (!bulkClassSubjectId) return;
        try {
            setLoadingBulk(true);
            const data = await fetchApi<GradeRecord[]>(`/grades/class-subject/${bulkClassSubjectId}`).catch(() => []);
            if (Array.isArray(data)) {
                const termGrades = data.filter((g) => g.term === bulkTerm);
                const scoreMap: Record<string, { score: number; gradeId?: string }> = {};

                termGrades.forEach((g) => {
                    scoreMap[g.studentId] = {
                        score: g.score,
                        gradeId: g.id,
                    };
                });

                setStudentScores(scoreMap);
            }
        } catch (err) {
            console.error('Failed to load bulk scores:', err);
        } finally {
            setLoadingBulk(false);
        }
    }, [bulkClassSubjectId, bulkTerm]);

    useEffect(() => {
        loadGrades();
    }, [loadGrades]);

    useEffect(() => {
        if (viewMode === 'BULK_ENTRY') {
            loadBulkScores();
        }
    }, [viewMode, loadBulkScores]);

    // Open Create Modal
    const handleOpenCreateModal = (defaultStudentId?: string, defaultClassSubjectId?: string) => {
        const studentId = defaultStudentId || (allTeacherStudents[0]?.id || '');
        let targetClassSubjectId = defaultClassSubjectId || '';

        if (!targetClassSubjectId) {
            if (studentId) {
                const foundCs = classSubjects.find((cs) =>
                    cs.class?.enrollments?.some((e: any) => e.student?.id === studentId)
                );
                targetClassSubjectId = foundCs?.id || classSubjects[0]?.id || '';
            } else {
                targetClassSubjectId = classSubjects[0]?.id || '';
            }
        }

        setCreateFormData({
            studentId,
            classSubjectId: targetClassSubjectId,
            term: 'Midterm',
            score: '',
            maxScore: '100',
        });
        setShowCreateModal(true);
    };

    // Available classSubjects in Create Modal based on selected student
    const availableClassSubjectsInCreateModal = useMemo(() => {
        if (!createFormData.studentId) return classSubjects;
        return classSubjects.filter((cs) =>
            cs.class?.enrollments?.some((e: any) => e.student?.id === createFormData.studentId)
        );
    }, [classSubjects, createFormData.studentId]);

    const handleCreateStudentChange = (stId: string) => {
        const available = classSubjects.filter((cs) =>
            cs.class?.enrollments?.some((e: any) => e.student?.id === stId)
        );
        setCreateFormData((prev) => ({
            ...prev,
            studentId: stId,
            classSubjectId: available.some((cs) => cs.id === prev.classSubjectId)
                ? prev.classSubjectId
                : available[0]?.id || classSubjects[0]?.id || '',
        }));
    };

    // Handle Create Grade
    const handleCreateGrade = async (e: React.FormEvent) => {
        e.preventDefault();
        const scoreNum = parseFloat(createFormData.score);
        const maxScoreNum = parseFloat(createFormData.maxScore);

        if (!createFormData.studentId || !createFormData.classSubjectId) {
            toast.error('Please select both a student and class subject.');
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
            try {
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
            } catch (postErr: any) {
                // If a grade already exists for this term, patch it
                const fresh = await fetchApi<GradeRecord[]>(
                    `/grades/class-subject/${createFormData.classSubjectId}`
                ).catch(() => []);
                const matched = fresh.find(
                    (g) => g.studentId === createFormData.studentId && g.term === createFormData.term
                );
                if (matched?.id) {
                    await fetchApi(`/grades/${matched.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({
                            score: scoreNum,
                            maxScore: maxScoreNum,
                            term: createFormData.term,
                        }),
                    });
                } else {
                    throw postErr;
                }
            }

            toast.success('Grade recorded successfully.');
            setShowCreateModal(false);
            await loadGrades();
            if (viewMode === 'BULK_ENTRY') {
                loadBulkScores();
            }
        } catch (error: any) {
            console.error('Failed to record grade:', error);
            toast.error(error.message || 'Failed to record grade.');
        } finally {
            setIsSubmittingCreate(false);
        }
    };

    // Open Edit Modal
    const handleOpenEditModal = (grade: GradeRecord) => {
        setEditingGrade(grade);
        setEditFormData({
            term: grade.term,
            score: grade.score.toString(),
            maxScore: grade.maxScore.toString(),
        });
    };

    // Handle Edit Submit
    const handleEditGrade = async (e: React.FormEvent) => {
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
            await loadGrades();
            if (viewMode === 'BULK_ENTRY') {
                loadBulkScores();
            }
        } catch (error: any) {
            console.error('Failed to update grade:', error);
            toast.error(error.message || 'Failed to update grade.');
        } finally {
            setIsSubmittingEdit(false);
        }
    };

    // Handle Delete Submit
    const handleDeleteGrade = async () => {
        if (!deletingGrade) return;
        try {
            setIsSubmittingDelete(true);
            await fetchApi(`/grades/${deletingGrade.id}`, {
                method: 'DELETE',
            });
            toast.success('Grade entry deleted.');
            setGrades((prev) => prev.filter((g) => g.id !== deletingGrade.id));
            setDeletingGrade(null);
            if (viewMode === 'BULK_ENTRY') {
                loadBulkScores();
            }
        } catch (error: any) {
            console.error('Failed to delete grade:', error);
            toast.error(error.message || 'Failed to delete grade. You can only delete grades you recorded.');
        } finally {
            setIsSubmittingDelete(false);
        }
    };

    // Bulk Score Change
    const handleScoreChange = (studentId: string, value: string) => {
        const num = parseFloat(value);
        setStudentScores((prev) => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                score: isNaN(num) ? 0 : Math.max(0, Math.min(bulkMaxScore, num)),
            },
        }));
    };

    // Handle Save Bulk Scores
    const handleSaveBulkScores = async () => {
        if (!bulkClassSubjectId) {
            toast.error('Please select a class subject.');
            return;
        }

        if (bulkEnrolledStudents.length === 0) {
            toast.error('No enrolled students in this class.');
            return;
        }

        try {
            setIsSavingBulk(true);
            let savedCount = 0;

            for (const student of bulkEnrolledStudents) {
                const entry = studentScores[student.id];
                if (entry && entry.score !== undefined) {
                    try {
                        if (entry.gradeId) {
                            await fetchApi(`/grades/${entry.gradeId}`, {
                                method: 'PATCH',
                                body: JSON.stringify({
                                    score: entry.score,
                                    maxScore: bulkMaxScore,
                                    term: bulkTerm,
                                }),
                            });
                        } else {
                            try {
                                await fetchApi('/grades', {
                                    method: 'POST',
                                    body: JSON.stringify({
                                        studentId: student.id,
                                        classSubjectId: bulkClassSubjectId,
                                        score: entry.score,
                                        maxScore: bulkMaxScore,
                                        term: bulkTerm,
                                    }),
                                });
                            } catch (postErr: any) {
                                const fresh = await fetchApi<GradeRecord[]>(
                                    `/grades/class-subject/${bulkClassSubjectId}`
                                ).catch(() => []);
                                const matched = fresh.find(
                                    (g) => g.studentId === student.id && g.term === bulkTerm
                                );
                                if (matched?.id) {
                                    await fetchApi(`/grades/${matched.id}`, {
                                        method: 'PATCH',
                                        body: JSON.stringify({
                                            score: entry.score,
                                            maxScore: bulkMaxScore,
                                            term: bulkTerm,
                                        }),
                                    });
                                } else {
                                    throw postErr;
                                }
                            }
                        }
                        savedCount++;
                    } catch (err: any) {
                        console.error(`Failed to submit grade for ${student.firstName}:`, err);
                    }
                }
            }

            if (savedCount > 0) {
                toast.success(`Successfully saved grades for ${savedCount} students.`);
                await loadGrades();
                await loadBulkScores();
            } else {
                toast.error('No scores were submitted.');
            }
        } catch (error: any) {
            console.error('Grade submit error:', error);
            toast.error(error.message || 'Error submitting grades.');
        } finally {
            setIsSavingBulk(false);
        }
    };

    // Filtered grades for history table
    const filteredGrades = useMemo(() => {
        return grades.filter((g) => {
            const query = searchQuery.toLowerCase().trim();
            const studentName = `${g.student?.firstName || ''} ${g.student?.lastName || ''}`.toLowerCase();
            const studentCode = (g.student?.studentCode || '').toLowerCase();
            const subjectName = (g.classSubject?.subject?.name || '').toLowerCase();
            const className = (g.classSubject?.class?.name || '').toLowerCase();

            const matchesQuery =
                !query ||
                studentName.includes(query) ||
                studentCode.includes(query) ||
                subjectName.includes(query) ||
                className.includes(query);

            const matchesTerm = termFilter === 'ALL' || g.term === termFilter;
            const matchesClassSubject =
                classSubjectFilter === 'ALL' || g.classSubjectId === classSubjectFilter;

            return matchesQuery && matchesTerm && matchesClassSubject;
        });
    }, [grades, searchQuery, termFilter, classSubjectFilter]);

    // Pagination
    const totalPages = Math.max(1, Math.ceil(filteredGrades.length / pageSize));
    const paginatedGrades = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredGrades.slice(start, start + pageSize);
    }, [filteredGrades, currentPage, pageSize]);

    // KPI Metrics
    const totalGradesCount = grades.length;
    const averagePercentage =
        grades.length > 0
            ? (
                  grades.reduce(
                      (acc, g) => acc + (g.maxScore > 0 ? (g.score / g.maxScore) * 100 : 0),
                      0
                  ) / grades.length
              ).toFixed(1)
            : '0.0';

    const passingCount = grades.filter((g) => g.maxScore > 0 && g.score / g.maxScore >= 0.5).length;
    const passingRate =
        grades.length > 0 ? Math.round((passingCount / grades.length) * 100) : 100;

    const honorsCount = grades.filter((g) => g.maxScore > 0 && g.score / g.maxScore >= 0.85).length;
    const honorsRate = grades.length > 0 ? Math.round((honorsCount / grades.length) * 100) : 0;

    // Create Modal live preview
    const createLivePreview = useMemo(() => {
        const sc = parseFloat(createFormData.score) || 0;
        const mx = parseFloat(createFormData.maxScore) || 100;
        return getGradeDetails(sc, mx);
    }, [createFormData.score, createFormData.maxScore]);

    // Edit Modal live preview
    const editLivePreview = useMemo(() => {
        const sc = parseFloat(editFormData.score) || 0;
        const mx = parseFloat(editFormData.maxScore) || 100;
        return getGradeDetails(sc, mx);
    }, [editFormData.score, editFormData.maxScore]);

    return (
        <div className="space-y-6">
            {/* Header Banner */}
            <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 p-5 sm:p-6 shadow-xl backdrop-blur-xl">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md ring-1 ring-white/10">
                                <Award className="h-5 w-5" />
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                                    Academic Gradebook
                                </h1>
                                <p className="text-xs text-slate-400">
                                    Record evaluation marks, manage term scores, and track student assessment metrics
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        {/* View Switcher Tabs */}
                        <div className="flex items-center rounded-2xl border border-slate-800 bg-slate-900/80 p-1">
                            <button
                                type="button"
                                onClick={() => setViewMode('EVALUATIONS')}
                                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-black transition-all cursor-pointer ${
                                    viewMode === 'EVALUATIONS'
                                        ? 'bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] text-white shadow-sm'
                                        : 'text-slate-400 hover:text-white'
                                }`}
                            >
                                <Layers className="h-3.5 w-3.5" />
                                <span>Evaluations Table</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('BULK_ENTRY')}
                                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-black transition-all cursor-pointer ${
                                    viewMode === 'BULK_ENTRY'
                                        ? 'bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] text-white shadow-sm'
                                        : 'text-slate-400 hover:text-white'
                                }`}
                            >
                                <FileSpreadsheet className="h-3.5 w-3.5" />
                                <span>Bulk Term Entry</span>
                            </button>
                        </div>

                        {/* Sync Button */}
                        <button
                            type="button"
                            onClick={() => loadGrades(true)}
                            disabled={isRefreshing}
                            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer disabled:opacity-50"
                            title="Synchronize records"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-sky-400' : ''}`} />
                            <span className="hidden sm:inline">Sync</span>
                        </button>

                        {/* + Record Grade Button */}
                        <button
                            type="button"
                            onClick={() => handleOpenCreateModal()}
                            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-4 py-2 text-xs font-black text-white shadow-md shadow-[#0F3B66]/30 hover:opacity-95 transition-all cursor-pointer"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Record Grade</span>
                        </button>
                    </div>
                </div>

                {/* KPI Metrics Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 mt-5 border-t border-slate-800/80">
                    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-3.5">
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Evaluations</div>
                        <div className="text-xl font-black text-white mt-1">{totalGradesCount}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">Recorded assessments</div>
                    </div>

                    <div className="rounded-2xl border border-sky-900/40 bg-sky-950/20 p-3.5">
                        <div className="text-[11px] font-bold text-sky-400 uppercase tracking-wider flex items-center justify-between">
                            <span>Average Score</span>
                            <TrendingUp className="h-3.5 w-3.5" />
                        </div>
                        <div className="text-xl font-black text-sky-400 mt-1">{averagePercentage}%</div>
                        <div className="text-[10px] text-sky-500/70 mt-0.5">Overall student mean</div>
                    </div>

                    <div className="rounded-2xl border border-emerald-900/40 bg-emerald-950/20 p-3.5">
                        <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center justify-between">
                            <span>Passing Rate</span>
                            <span className="text-[10px] font-black bg-emerald-500/20 px-1.5 py-0.2 rounded-md">{passingRate}%</span>
                        </div>
                        <div className="text-xl font-black text-emerald-400 mt-1">{passingCount}</div>
                        <div className="text-[10px] text-emerald-500/70 mt-0.5">Score &ge; 50% threshold</div>
                    </div>

                    <div className="rounded-2xl border border-indigo-900/40 bg-indigo-950/20 p-3.5">
                        <div className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider flex items-center justify-between">
                            <span>Distinction</span>
                            <span className="text-[10px] font-black bg-indigo-500/20 px-1.5 py-0.2 rounded-md">{honorsRate}%</span>
                        </div>
                        <div className="text-xl font-black text-indigo-400 mt-1">{honorsCount}</div>
                        <div className="text-[10px] text-indigo-500/70 mt-0.5">Score &ge; 85% high honors</div>
                    </div>
                </div>
            </div>

            {/* VIEW MODE A: EVALUATIONS TABLE (SuperAdmin History View) */}
            {viewMode === 'EVALUATIONS' && (
                <div className="space-y-4">
                    {/* Search & Filter Bar */}
                    <div className="rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 p-4 shadow-xl backdrop-blur-xl space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {/* Search Input */}
                            <div className="relative">
                                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                                <input
                                    type="text"
                                    placeholder="Search student, code, subject..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none transition-all"
                                />
                            </div>

                            {/* Term Filter */}
                            <select
                                value={termFilter}
                                onChange={(e) => {
                                    setTermFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer"
                            >
                                <option value="ALL">All Evaluation Terms</option>
                                {termsList.map((term) => (
                                    <option key={term} value={term} className="bg-slate-900 text-white">
                                        {term}
                                    </option>
                                ))}
                            </select>

                            {/* Class & Subject Filter */}
                            <select
                                value={classSubjectFilter}
                                onChange={(e) => {
                                    setClassSubjectFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer"
                            >
                                <option value="ALL">All Assigned Classes</option>
                                {classSubjects.map((cs) => (
                                    <option key={cs.id} value={cs.id} className="bg-slate-900 text-white">
                                        {cs.class?.name} &bull; {cs.subject?.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Reset Filters Shortcut */}
                        {(searchQuery || termFilter !== 'ALL' || classSubjectFilter !== 'ALL') && (
                            <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs text-slate-400">
                                <span>Showing {filteredGrades.length} matching evaluation records</span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setTermFilter('ALL');
                                        setClassSubjectFilter('ALL');
                                        setCurrentPage(1);
                                    }}
                                    className="text-sky-400 hover:text-sky-300 font-bold cursor-pointer"
                                >
                                    Reset all filters
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Evaluations Table */}
                    <div className="rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 shadow-xl backdrop-blur-xl overflow-hidden">
                        <div className="overflow-x-auto [scrollbar-width:thin]">
                            <table className="w-full min-w-[700px] text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-800 bg-slate-900/90 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                        <th className="py-3 px-5">Student</th>
                                        <th className="py-3 px-4">Class &amp; Subject</th>
                                        <th className="py-3 px-4">Term</th>
                                        <th className="py-3 px-4">Score / Max</th>
                                        <th className="py-3 px-4">Performance</th>
                                        <th className="py-3 px-4">Grade</th>
                                        <th className="py-3 px-5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/60 text-xs">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={7} className="py-12 text-center text-slate-400">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
                                                    <span>Loading grade evaluations...</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : paginatedGrades.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="py-12 text-center text-slate-500">
                                                No evaluation records found matching current filters.
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedGrades.map((grade) => {
                                            const studentName = `${grade.student?.firstName || ''} ${grade.student?.lastName || ''}`.trim() || 'Unknown Student';
                                            const studentCode = grade.student?.studentCode || 'N/A';
                                            const className = grade.classSubject?.class?.name || 'Class';
                                            const subjectName = grade.classSubject?.subject?.name || 'Subject';
                                            const pct = grade.maxScore > 0 ? Math.round((grade.score / grade.maxScore) * 100) : 0;
                                            const details = getGradeDetails(grade.score, grade.maxScore);

                                            return (
                                                <tr key={grade.id} className="hover:bg-slate-800/30 transition-colors">
                                                    <td className="py-3 px-5">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-sky-300 font-bold text-xs ring-1 ring-white/10">
                                                                {studentName.slice(0, 2).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold text-white block">
                                                                    {studentName}
                                                                </span>
                                                                <span className="text-[10px] text-slate-400 font-mono">
                                                                    {studentCode}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="py-3 px-4">
                                                        <span className="font-bold text-slate-200 block">
                                                            {subjectName}
                                                        </span>
                                                        <span className="text-[10px] text-slate-400">
                                                            {className}
                                                        </span>
                                                    </td>

                                                    <td className="py-3 px-4">
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-800 border border-slate-700/60 text-slate-300">
                                                            {grade.term}
                                                        </span>
                                                    </td>

                                                    <td className="py-3 px-4 font-mono font-bold text-white">
                                                        <span>{grade.score}</span>
                                                        <span className="text-slate-500 font-normal"> / {grade.maxScore}</span>
                                                    </td>

                                                    {/* Progress Bar & Percentage */}
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-16 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                                                <div
                                                                    className={`h-full rounded-full transition-all duration-300 ${
                                                                        pct >= 85
                                                                            ? 'bg-emerald-500'
                                                                            : pct >= 60
                                                                            ? 'bg-sky-500'
                                                                            : pct >= 50
                                                                            ? 'bg-amber-500'
                                                                            : 'bg-rose-500'
                                                                    }`}
                                                                    style={{ width: `${Math.min(100, pct)}%` }}
                                                                />
                                                            </div>
                                                            <span className="font-mono text-xs font-bold text-slate-200">
                                                                {pct}%
                                                            </span>
                                                        </div>
                                                    </td>

                                                    {/* Letter Grade Badge */}
                                                    <td className="py-3 px-4">
                                                        <span
                                                            className={`inline-flex items-center justify-center font-black px-2.5 py-0.5 rounded-lg border text-xs ${details.color}`}
                                                        >
                                                            {details.letter}
                                                        </span>
                                                    </td>

                                                    {/* Row Actions */}
                                                    <td className="py-3 px-5 text-right whitespace-nowrap">
                                                        <div className="inline-flex items-center gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleOpenEditModal(grade)}
                                                                className="p-1.5 rounded-lg border border-slate-800 bg-slate-900/60 text-slate-400 hover:text-sky-400 hover:border-sky-900/50 hover:bg-sky-950/30 transition-all cursor-pointer"
                                                                title="Edit evaluation score"
                                                            >
                                                                <Edit3 className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setDeletingGrade(grade)}
                                                                className="p-1.5 rounded-lg border border-slate-800 bg-slate-900/60 text-slate-400 hover:text-rose-400 hover:border-rose-900/50 hover:bg-rose-950/30 transition-all cursor-pointer"
                                                                title="Delete evaluation"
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
                        {filteredGrades.length > 0 && (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-900/60 border-t border-slate-800/80 text-xs text-slate-400">
                                <div>
                                    Showing{' '}
                                    <span className="font-bold text-white">
                                        {(currentPage - 1) * pageSize + 1}
                                    </span>{' '}
                                    to{' '}
                                    <span className="font-bold text-white">
                                        {Math.min(currentPage * pageSize, filteredGrades.length)}
                                    </span>{' '}
                                    of{' '}
                                    <span className="font-bold text-white">
                                        {filteredGrades.length}
                                    </span>{' '}
                                    records
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                        className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 disabled:opacity-40 transition-all cursor-pointer"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </button>

                                    <span className="font-bold text-slate-200 px-2">
                                        Page {currentPage} of {totalPages}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                        disabled={currentPage === totalPages}
                                        className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 disabled:opacity-40 transition-all cursor-pointer"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* VIEW MODE B: BULK TERM ENTRY (Spreadsheet Batch Scoring) */}
            {viewMode === 'BULK_ENTRY' && (
                <div className="space-y-4">
                    {/* Controls Bar */}
                    <div className="rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 p-5 shadow-xl backdrop-blur-xl space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-base font-black text-white flex items-center gap-2">
                                    <FileSpreadsheet className="h-5 w-5 text-sky-400" />
                                    <span>Bulk Term Evaluation Sheet</span>
                                </h2>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    Batch enter assessment scores for all enrolled students in your course
                                </p>
                            </div>

                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 bg-sky-950/40 border border-sky-800/40 px-3 py-1.5 rounded-xl">
                                <span>Assessment:</span>
                                <span className="text-white font-black">{bulkTerm}</span>
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-800/80">
                            {/* Class Subject */}
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                    Class &amp; Subject
                                </label>
                                <select
                                    value={bulkClassSubjectId}
                                    onChange={(e) => setBulkClassSubjectId(e.target.value)}
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer"
                                >
                                    {classSubjects.length === 0 ? (
                                        <option value="">No classes assigned</option>
                                    ) : (
                                        classSubjects.map((cs) => (
                                            <option key={cs.id} value={cs.id} className="bg-slate-900 text-white">
                                                {cs.class?.name} &bull; {cs.subject?.name}
                                            </option>
                                        ))
                                    )}
                                </select>
                            </div>

                            {/* Term Selector */}
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                    Evaluation Term
                                </label>
                                <select
                                    value={bulkTerm}
                                    onChange={(e) => setBulkTerm(e.target.value)}
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer"
                                >
                                    {termsList.map((term) => (
                                        <option key={term} value={term} className="bg-slate-900 text-white">
                                            {term}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Max Total Score */}
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                    Max Total Score
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    max="500"
                                    value={bulkMaxScore}
                                    onChange={(e) => setBulkMaxScore(Math.max(1, parseInt(e.target.value) || 100))}
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Bulk Scoring Table */}
                    <div className="rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 shadow-xl backdrop-blur-xl overflow-hidden">
                        <div className="overflow-x-auto [scrollbar-width:thin]">
                            <table className="w-full min-w-[650px] text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-800 bg-slate-900/90 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                        <th className="py-3 px-5">Student Roster</th>
                                        <th className="py-3 px-4">Student Code</th>
                                        <th className="py-3 px-4 w-44">Score / {bulkMaxScore}</th>
                                        <th className="py-3 px-4">Percentage</th>
                                        <th className="py-3 px-5 text-right">Letter Grade</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/60 text-xs">
                                    {loadingBulk ? (
                                        <tr>
                                            <td colSpan={5} className="py-12 text-center text-slate-400">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
                                                    <span>Retrieving section evaluation records...</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : bulkEnrolledStudents.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-12 text-center text-slate-500">
                                                No enrolled students in this class section.
                                            </td>
                                        </tr>
                                    ) : (
                                        bulkEnrolledStudents.map((student) => {
                                            const entry = studentScores[student.id];
                                            const scoreVal = entry !== undefined ? entry.score : '';
                                            const numScore = typeof scoreVal === 'number' ? scoreVal : 0;
                                            const pct = Math.round((numScore / bulkMaxScore) * 100);
                                            const details = getGradeDetails(numScore, bulkMaxScore);
                                            const fullName = `${student.firstName} ${student.lastName}`.trim();

                                            return (
                                                <tr key={student.id} className="hover:bg-slate-800/30 transition-colors">
                                                    <td className="py-3 px-5">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-sky-300 font-bold text-xs ring-1 ring-white/10">
                                                                {fullName.slice(0, 2).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold text-white block">
                                                                    {fullName}
                                                                </span>
                                                                <span className="text-[10px] text-slate-400">
                                                                    {student.phoneNumber || 'No phone'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="py-3 px-4 font-mono font-bold text-slate-300">
                                                        {student.studentCode}
                                                    </td>

                                                    {/* Score Input */}
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center gap-1.5">
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                max={bulkMaxScore}
                                                                placeholder="Score"
                                                                value={scoreVal}
                                                                onChange={(e) => handleScoreChange(student.id, e.target.value)}
                                                                className="w-24 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white text-center focus:border-[#1D70B8] focus:outline-none transition-all font-mono"
                                                            />
                                                            <span className="text-slate-500 text-xs">/ {bulkMaxScore}</span>
                                                        </div>
                                                    </td>

                                                    {/* Percentage Progress */}
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-16 h-2 rounded-full bg-slate-800 overflow-hidden">
                                                                <div
                                                                    className={`h-full rounded-full transition-all duration-300 ${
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
                                                            <span className="font-mono text-xs font-bold text-slate-200">
                                                                {pct}%
                                                            </span>
                                                        </div>
                                                    </td>

                                                    {/* Letter Grade */}
                                                    <td className="py-3 px-5 text-right whitespace-nowrap">
                                                        <span
                                                            className={`inline-flex items-center justify-center font-black px-2.5 py-0.5 rounded-lg border text-xs ${details.color}`}
                                                        >
                                                            {details.letter}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Submit Action Footer */}
                        <div className="p-4 bg-slate-900/60 border-t border-slate-800/80 flex items-center justify-between">
                            <p className="text-xs text-slate-400">
                                Evaluations for {bulkTerm} &bull; {currentBulkClassSubject?.subject?.name || 'Subject'}
                            </p>

                            <button
                                type="button"
                                onClick={handleSaveBulkScores}
                                disabled={isSavingBulk || bulkEnrolledStudents.length === 0}
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#0F3B66]/30 hover:opacity-90 transition-all cursor-pointer disabled:opacity-50"
                            >
                                {isSavingBulk ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Saving Marks...</span>
                                    </>
                                ) : (
                                    <>
                                        <Save className="h-4 w-4" />
                                        <span>Submit Grades to Gradebook</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: RECORD / CREATE GRADE */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-[#0B0F17] p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white">
                                    <Plus className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Record Student Grade</h3>
                                    <p className="text-xs text-slate-400">Input student assessment mark and evaluation term</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowCreateModal(false)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateGrade} className="space-y-4">
                            {/* Student */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-300">
                                    Student <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={createFormData.studentId}
                                    onChange={(e) => handleCreateStudentChange(e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer"
                                >
                                    <option value="">-- Choose Student --</option>
                                    {allTeacherStudents.map((st) => (
                                        <option key={st.id} value={st.id} className="bg-slate-900 text-white">
                                            {st.firstName} {st.lastName} ({st.studentCode}) &bull; {st.className}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Class & Subject */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-300">
                                    Class &amp; Subject <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={createFormData.classSubjectId}
                                    onChange={(e) => setCreateFormData({ ...createFormData, classSubjectId: e.target.value })}
                                    required
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer"
                                >
                                    <option value="">-- Select Class &amp; Subject --</option>
                                    {availableClassSubjectsInCreateModal.map((cs) => (
                                        <option key={cs.id} value={cs.id} className="bg-slate-900 text-white">
                                            {cs.class?.name} &bull; {cs.subject?.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Evaluation Term */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-300">
                                    Evaluation Term <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={createFormData.term}
                                    onChange={(e) => setCreateFormData({ ...createFormData, term: e.target.value })}
                                    required
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer"
                                >
                                    {termsList.map((term) => (
                                        <option key={term} value={term} className="bg-slate-900 text-white">
                                            {term}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Scores: Score & Max Score */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-300">
                                        Score <span className="text-rose-400">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        placeholder="e.g. 85"
                                        value={createFormData.score}
                                        onChange={(e) => setCreateFormData({ ...createFormData, score: e.target.value })}
                                        required
                                        className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all font-mono"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-300">
                                        Max Score <span className="text-rose-400">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="1"
                                        value={createFormData.maxScore}
                                        onChange={(e) => setCreateFormData({ ...createFormData, maxScore: e.target.value })}
                                        required
                                        className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all font-mono"
                                    />
                                </div>
                            </div>

                            {/* Live Evaluation Preview Card */}
                            {createFormData.score !== '' && (
                                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 flex items-center justify-between">
                                    <div>
                                        <span className="text-[11px] font-bold text-slate-400 block">
                                            Projected Standing:
                                        </span>
                                        <span className="text-sm font-black text-white">
                                            {createLivePreview.label} (
                                            {createFormData.maxScore
                                                ? Math.round(
                                                      (parseFloat(createFormData.score) /
                                                          parseFloat(createFormData.maxScore)) *
                                                          100
                                                  )
                                                : 0}
                                            %)
                                        </span>
                                    </div>
                                    <span
                                        className={`inline-flex items-center justify-center font-black px-3 py-1 rounded-xl border text-sm ${createLivePreview.color}`}
                                    >
                                        {createLivePreview.letter}
                                    </span>
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-800/80">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="rounded-xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmittingCreate}
                                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2 text-xs font-bold text-white shadow-md shadow-[#0F3B66]/30 hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmittingCreate ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Submitting...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-4 w-4" />
                                            <span>Save Grade</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: EDIT GRADE */}
            {editingGrade && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-[#0B0F17] p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-950/50 border border-sky-800/50 text-sky-400">
                                    <Edit3 className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Edit Evaluation Grade</h3>
                                    <p className="text-xs text-slate-400">
                                        Updating grade for {editingGrade.student?.firstName} {editingGrade.student?.lastName}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditingGrade(null)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleEditGrade} className="space-y-4">
                            {/* Course Read-only summary */}
                            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3 text-xs space-y-0.5">
                                <div className="text-white font-bold">
                                    {editingGrade.classSubject?.subject?.name}
                                </div>
                                <div className="text-slate-400">
                                    Class: {editingGrade.classSubject?.class?.name} &bull; Code: {editingGrade.student?.studentCode}
                                </div>
                            </div>

                            {/* Term Selector */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-300">
                                    Evaluation Term <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={editFormData.term}
                                    onChange={(e) => setEditFormData({ ...editFormData, term: e.target.value })}
                                    required
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer"
                                >
                                    {termsList.map((term) => (
                                        <option key={term} value={term} className="bg-slate-900 text-white">
                                            {term}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Scores: Score & Max Score */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-300">
                                        Score <span className="text-rose-400">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        value={editFormData.score}
                                        onChange={(e) => setEditFormData({ ...editFormData, score: e.target.value })}
                                        required
                                        className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all font-mono"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-300">
                                        Max Score <span className="text-rose-400">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="1"
                                        value={editFormData.maxScore}
                                        onChange={(e) => setEditFormData({ ...editFormData, maxScore: e.target.value })}
                                        required
                                        className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all font-mono"
                                    />
                                </div>
                            </div>

                            {/* Live Evaluation Preview */}
                            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 flex items-center justify-between">
                                <div>
                                    <span className="text-[11px] font-bold text-slate-400 block">
                                        Updated Standing:
                                    </span>
                                    <span className="text-sm font-black text-white">
                                        {editLivePreview.label} (
                                        {editFormData.maxScore
                                            ? Math.round(
                                                  (parseFloat(editFormData.score) /
                                                      parseFloat(editFormData.maxScore)) *
                                                      100
                                              )
                                            : 0}
                                        %)
                                    </span>
                                </div>
                                <span
                                    className={`inline-flex items-center justify-center font-black px-3 py-1 rounded-xl border text-sm ${editLivePreview.color}`}
                                >
                                    {editLivePreview.letter}
                                </span>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-800/80">
                                <button
                                    type="button"
                                    onClick={() => setEditingGrade(null)}
                                    className="rounded-xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmittingEdit}
                                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2 text-xs font-bold text-white shadow-md shadow-[#0F3B66]/30 hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmittingEdit ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Updating...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-4 w-4" />
                                            <span>Update Evaluation</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: DELETE CONFIRMATION */}
            {deletingGrade && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-[#0B0F17] p-6 shadow-2xl space-y-4">
                        <div className="flex items-center gap-3 text-rose-400">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-950/50 border border-rose-800/50">
                                <Trash2 className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-black text-white">Delete Grade Evaluation</h3>
                                <p className="text-xs text-slate-400">Are you sure you want to remove this grade entry?</p>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3 text-xs space-y-1">
                            <div className="text-white font-bold">
                                {deletingGrade.student?.firstName} {deletingGrade.student?.lastName}
                            </div>
                            <div className="text-slate-400">
                                Course: {deletingGrade.classSubject?.subject?.name} &bull; {deletingGrade.classSubject?.class?.name}
                            </div>
                            <div className="text-slate-500 font-mono">
                                Term: {deletingGrade.term} &bull; Score: {deletingGrade.score} / {deletingGrade.maxScore}
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-2.5 pt-3">
                            <button
                                type="button"
                                onClick={() => setDeletingGrade(null)}
                                className="rounded-xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteGrade}
                                disabled={isSubmittingDelete}
                                className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 transition-all cursor-pointer disabled:opacity-50"
                            >
                                {isSubmittingDelete ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Deleting...</span>
                                    </>
                                ) : (
                                    <>
                                        <Trash2 className="h-4 w-4" />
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
};

export default TeacherGradebook;
