"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    CalendarCheck,
    CheckCircle2,
    Clock,
    AlertTriangle,
    Check,
    Loader2,
    Calendar,
    Users,
    Save,
    RotateCcw,
    XCircle,
    ShieldAlert,
    Search,
    RefreshCw,
    Plus,
    Filter,
    ChevronLeft,
    ChevronRight,
    Trash2,
    CalendarDays,
    Layers,
    ListFilter,
    X,
    Sparkles,
    UserCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';
import { AssignedClassSubject } from './TeacherClassesGrid';

export type AttendanceStatusType = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

export interface AttendanceRecord {
    id: string;
    studentId: string;
    classSubjectId: string;
    teacherId?: string;
    date: string;
    status: AttendanceStatusType;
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

interface TeacherAttendanceManagerProps {
    classSubjects: AssignedClassSubject[];
    initialClassSubjectId?: string | null;
}

export const TeacherAttendanceManager: React.FC<TeacherAttendanceManagerProps> = ({
    classSubjects = [],
    initialClassSubjectId,
}) => {
    // Mode switcher: 'LOGS' (SuperAdmin-style history table) vs 'ROSTER' (Daily roll call spreadsheet)
    const [viewMode, setViewMode] = useState<'LOGS' | 'ROSTER'>('LOGS');

    // Attendance Records Data State
    const [attendances, setAttendances] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Filters for Logs
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'ALL' | AttendanceStatusType>('ALL');
    const [classSubjectFilter, setClassSubjectFilter] = useState<string>('ALL');
    const [dateFilter, setDateFilter] = useState<string>('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Record Attendance Modal State
    const [showRecordModal, setShowRecordModal] = useState(false);
    const [isSubmittingRecord, setIsSubmittingRecord] = useState(false);
    const [recordForm, setRecordForm] = useState<{
        studentId: string;
        classSubjectId: string;
        date: string;
        status: AttendanceStatusType;
    }>({
        studentId: '',
        classSubjectId: '',
        date: new Date().toISOString().split('T')[0],
        status: 'PRESENT',
    });

    // Delete Record Modal State
    const [deletingRecord, setDeletingRecord] = useState<AttendanceRecord | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Quick Status Update
    const [updatingRecordId, setUpdatingRecordId] = useState<string | null>(null);

    // Roster / Roll Call Mode State
    const [rosterClassSubjectId, setRosterClassSubjectId] = useState<string>(
        initialClassSubjectId || classSubjects[0]?.id || ''
    );
    const [rosterDate, setRosterDate] = useState<string>(() => {
        return new Date().toISOString().split('T')[0];
    });
    const [rosterStatuses, setRosterStatuses] = useState<Record<string, AttendanceStatusType>>({});
    const [loadingRoster, setLoadingRoster] = useState(false);
    const [isSavingRoster, setIsSavingRoster] = useState(false);
    const [rosterExistingRecords, setRosterExistingRecords] = useState<AttendanceRecord[]>([]);

    // Sync selected class-subject with initialClassSubjectId
    useEffect(() => {
        if (initialClassSubjectId && classSubjects.some((cs) => cs.id === initialClassSubjectId)) {
            setRosterClassSubjectId(initialClassSubjectId);
            setClassSubjectFilter(initialClassSubjectId);
        } else if (!rosterClassSubjectId && classSubjects.length > 0) {
            setRosterClassSubjectId(classSubjects[0].id);
        }
    }, [initialClassSubjectId, classSubjects]);

    // Assigned class subject IDs for quick membership checks
    const assignedClassSubjectIds = useMemo(() => {
        return new Set(classSubjects.map((cs) => cs.id));
    }, [classSubjects]);

    // Unique enrolled students across all assigned classes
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

    // Active roster ClassSubject object
    const currentRosterClassSubject = useMemo(() => {
        return classSubjects.find((cs) => cs.id === rosterClassSubjectId);
    }, [classSubjects, rosterClassSubjectId]);

    // Enrolled students in current roster class
    const rosterEnrolledStudents = useMemo(() => {
        return currentRosterClassSubject?.class?.enrollments?.map((e) => e.student) || [];
    }, [currentRosterClassSubject]);

    // Load Attendance Logs
    const loadAttendance = useCallback(async (showToast = false) => {
        try {
            setIsRefreshing(true);
            let records: AttendanceRecord[] = [];

            try {
                // Try fetching all attendance logs
                const data = await fetchApi<AttendanceRecord[]>('/attendance');
                if (Array.isArray(data)) {
                    // Filter down to records belonging to this teacher's assigned classSubjects
                    records = data.filter((rec) => assignedClassSubjectIds.has(rec.classSubjectId));
                }
            } catch {
                // Fallback: fetch per classSubject
                const results = await Promise.all(
                    classSubjects.map((cs) =>
                        fetchApi<AttendanceRecord[]>(`/attendance/class-subject/${cs.id}`).catch(() => [])
                    )
                );
                records = results.flat();
            }

            // Sort newest first
            records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            setAttendances(records);

            if (showToast) {
                toast.success('Attendance records synchronized.');
            }
        } catch (error: any) {
            console.error('Failed to load attendance:', error);
            toast.error(error.message || 'Failed to load attendance records.');
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    }, [classSubjects, assignedClassSubjectIds]);

    // Load existing records for the Roster mode
    const loadRosterRecords = useCallback(async () => {
        if (!rosterClassSubjectId) return;
        try {
            setLoadingRoster(true);
            const data = await fetchApi<AttendanceRecord[]>(`/attendance/class-subject/${rosterClassSubjectId}`).catch(
                () => []
            );
            if (Array.isArray(data)) {
                setRosterExistingRecords(data);

                // Match records with selected rosterDate
                const dateRecords = data.filter((rec) => {
                    if (!rec.date) return false;
                    const recDate = new Date(rec.date).toISOString().split('T')[0];
                    return recDate === rosterDate;
                });

                const newStatuses: Record<string, AttendanceStatusType> = {};
                dateRecords.forEach((rec) => {
                    if (rec.studentId && rec.status) {
                        newStatuses[rec.studentId] = rec.status;
                    }
                });

                // Default remaining students to PRESENT
                rosterEnrolledStudents.forEach((st) => {
                    if (!newStatuses[st.id]) {
                        newStatuses[st.id] = 'PRESENT';
                    }
                });

                setRosterStatuses(newStatuses);
            }
        } catch (err) {
            console.error('Failed to load roster records:', err);
            const defaults: Record<string, AttendanceStatusType> = {};
            rosterEnrolledStudents.forEach((st) => {
                defaults[st.id] = 'PRESENT';
            });
            setRosterStatuses(defaults);
        } finally {
            setLoadingRoster(false);
        }
    }, [rosterClassSubjectId, rosterDate, rosterEnrolledStudents]);

    useEffect(() => {
        loadAttendance();
    }, [loadAttendance]);

    useEffect(() => {
        if (viewMode === 'ROSTER') {
            loadRosterRecords();
        }
    }, [viewMode, loadRosterRecords]);

    // Open Record Modal
    const handleOpenRecordModal = (defaultStudentId?: string, defaultClassSubjectId?: string) => {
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

        setRecordForm({
            studentId,
            classSubjectId: targetClassSubjectId,
            date: new Date().toISOString().split('T')[0],
            status: 'PRESENT',
        });
        setShowRecordModal(true);
    };

    // Filter available classSubjects for the currently selected student in the Record Modal
    const availableClassSubjectsInModal = useMemo(() => {
        if (!recordForm.studentId) return classSubjects;
        return classSubjects.filter((cs) =>
            cs.class?.enrollments?.some((e: any) => e.student?.id === recordForm.studentId)
        );
    }, [classSubjects, recordForm.studentId]);

    // When student changes in modal, auto-pick their first assigned classSubject if current is invalid
    const handleModalStudentChange = (stId: string) => {
        const available = classSubjects.filter((cs) =>
            cs.class?.enrollments?.some((e: any) => e.student?.id === stId)
        );
        setRecordForm((prev) => ({
            ...prev,
            studentId: stId,
            classSubjectId: available.some((cs) => cs.id === prev.classSubjectId)
                ? prev.classSubjectId
                : available[0]?.id || classSubjects[0]?.id || '',
        }));
    };

    // Submit single record from Record Modal
    const handleRecordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!recordForm.studentId) {
            toast.error('Please select a student.');
            return;
        }
        if (!recordForm.classSubjectId) {
            toast.error('Please select a class subject.');
            return;
        }
        if (!recordForm.date) {
            toast.error('Please specify the session date.');
            return;
        }

        try {
            setIsSubmittingRecord(true);
            const dateIso = new Date(`${recordForm.date}T12:00:00Z`).toISOString();

            try {
                await fetchApi('/attendance', {
                    method: 'POST',
                    body: JSON.stringify({
                        studentId: recordForm.studentId,
                        classSubjectId: recordForm.classSubjectId,
                        date: dateIso,
                        status: recordForm.status,
                    }),
                });
            } catch (postErr: any) {
                // If already recorded for this date, look up and patch
                const existing = attendances.find((rec) => {
                    const recDate = new Date(rec.date).toISOString().split('T')[0];
                    return (
                        rec.studentId === recordForm.studentId &&
                        rec.classSubjectId === recordForm.classSubjectId &&
                        recDate === recordForm.date
                    );
                });

                if (existing?.id) {
                    await fetchApi(`/attendance/${existing.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: recordForm.status }),
                    });
                } else {
                    throw postErr;
                }
            }

            toast.success('Attendance recorded successfully!');
            setShowRecordModal(false);
            await loadAttendance();
            if (viewMode === 'ROSTER') {
                loadRosterRecords();
            }
        } catch (error: any) {
            console.error('Failed to record attendance:', error);
            toast.error(error.message || 'Failed to record attendance.');
        } finally {
            setIsSubmittingRecord(false);
        }
    };

    // Quick Status Cycle (Present -> Late -> Excused -> Absent)
    const handleQuickCycleStatus = async (record: AttendanceRecord) => {
        const cycleMap: Record<AttendanceStatusType, AttendanceStatusType> = {
            PRESENT: 'LATE',
            LATE: 'EXCUSED',
            EXCUSED: 'ABSENT',
            ABSENT: 'PRESENT',
        };
        const nextStatus = cycleMap[record.status] || 'PRESENT';

        setUpdatingRecordId(record.id);
        try {
            await fetchApi(`/attendance/${record.id}`, {
                method: 'PATCH',
                body: JSON.stringify({ status: nextStatus }),
            });
            toast.success(`Status updated to ${nextStatus}`);
            setAttendances((prev) =>
                prev.map((r) => (r.id === record.id ? { ...r, status: nextStatus } : r))
            );
        } catch (err: any) {
            console.error('Failed to update status:', err);
            toast.error(err.message || 'Failed to update attendance status.');
        } finally {
            setUpdatingRecordId(null);
        }
    };

    // Delete Record
    const handleDeleteRecord = async () => {
        if (!deletingRecord) return;
        try {
            setIsDeleting(true);
            await fetchApi(`/attendance/${deletingRecord.id}`, {
                method: 'DELETE',
            });
            toast.success('Attendance record deleted.');
            setAttendances((prev) => prev.filter((r) => r.id !== deletingRecord.id));
            setDeletingRecord(null);
            if (viewMode === 'ROSTER') {
                loadRosterRecords();
            }
        } catch (err: any) {
            console.error('Failed to delete attendance record:', err);
            toast.error(err.message || 'Failed to delete record. You can only delete records you created.');
        } finally {
            setIsDeleting(false);
        }
    };

    // Roll Call / Roster Bulk Save
    const handleSaveRosterAttendance = async () => {
        if (!rosterClassSubjectId) {
            toast.error('Please select a class subject.');
            return;
        }

        if (rosterEnrolledStudents.length === 0) {
            toast.error('No enrolled students in this section.');
            return;
        }

        try {
            setIsSavingRoster(true);
            let successCount = 0;
            const dateIso = new Date(`${rosterDate}T12:00:00Z`).toISOString();

            for (const student of rosterEnrolledStudents) {
                const status = rosterStatuses[student.id] || 'PRESENT';

                const existingRec = rosterExistingRecords.find((rec) => {
                    if (!rec.date) return false;
                    const recDate = new Date(rec.date).toISOString().split('T')[0];
                    return rec.studentId === student.id && recDate === rosterDate;
                });

                try {
                    if (existingRec?.id) {
                        await fetchApi(`/attendance/${existingRec.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status }),
                        });
                    } else {
                        try {
                            await fetchApi('/attendance', {
                                method: 'POST',
                                body: JSON.stringify({
                                    studentId: student.id,
                                    classSubjectId: rosterClassSubjectId,
                                    date: dateIso,
                                    status,
                                }),
                            });
                        } catch (postErr: any) {
                            const fresh = await fetchApi<AttendanceRecord[]>(
                                `/attendance/class-subject/${rosterClassSubjectId}`
                            ).catch(() => []);
                            const matched = fresh.find((r) => {
                                const rDate = new Date(r.date).toISOString().split('T')[0];
                                return r.studentId === student.id && rDate === rosterDate;
                            });
                            if (matched?.id) {
                                await fetchApi(`/attendance/${matched.id}`, {
                                    method: 'PATCH',
                                    body: JSON.stringify({ status }),
                                });
                            } else {
                                throw postErr;
                            }
                        }
                    }
                    successCount++;
                } catch (err: any) {
                    console.error(`Failed to record attendance for ${student.firstName}:`, err);
                }
            }

            if (successCount > 0) {
                toast.success(`Recorded roll call for ${successCount} students.`);
                await loadAttendance();
                await loadRosterRecords();
            } else {
                toast.error('Failed to submit roll call records.');
            }
        } catch (error: any) {
            console.error('Roster save error:', error);
            toast.error(error.message || 'Error saving roll call attendance.');
        } finally {
            setIsSavingRoster(false);
        }
    };

    // Bulk toggle for roster
    const handleRosterMarkAll = (status: AttendanceStatusType) => {
        const next: Record<string, AttendanceStatusType> = {};
        rosterEnrolledStudents.forEach((st) => {
            next[st.id] = status;
        });
        setRosterStatuses(next);
        toast.success(`Marked all students as ${status}`);
    };

    // Filtered logs
    const filteredLogs = useMemo(() => {
        return attendances.filter((rec) => {
            const query = searchQuery.toLowerCase().trim();
            const studentName = `${rec.student?.firstName || ''} ${rec.student?.lastName || ''}`.toLowerCase();
            const studentCode = (rec.student?.studentCode || '').toLowerCase();
            const subjectName = (rec.classSubject?.subject?.name || '').toLowerCase();
            const className = (rec.classSubject?.class?.name || '').toLowerCase();

            const matchesQuery =
                !query ||
                studentName.includes(query) ||
                studentCode.includes(query) ||
                subjectName.includes(query) ||
                className.includes(query);

            const matchesStatus = statusFilter === 'ALL' || rec.status === statusFilter;
            const matchesClassSubject =
                classSubjectFilter === 'ALL' || rec.classSubjectId === classSubjectFilter;

            let matchesDate = true;
            if (dateFilter) {
                const recDate = new Date(rec.date).toISOString().split('T')[0];
                matchesDate = recDate === dateFilter;
            }

            return matchesQuery && matchesStatus && matchesClassSubject && matchesDate;
        });
    }, [attendances, searchQuery, statusFilter, classSubjectFilter, dateFilter]);

    // Pagination for logs
    const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
    const paginatedLogs = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredLogs.slice(start, start + pageSize);
    }, [filteredLogs, currentPage, pageSize]);

    // Overall KPI Stats
    const totalRecords = attendances.length;
    const presentCount = attendances.filter((a) => a.status === 'PRESENT').length;
    const lateCount = attendances.filter((a) => a.status === 'LATE').length;
    const absentCount = attendances.filter((a) => a.status === 'ABSENT').length;
    const excusedCount = attendances.filter((a) => a.status === 'EXCUSED').length;

    const presentRate = totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0;
    const absentRate = totalRecords > 0 ? Math.round((absentCount / totalRecords) * 100) : 0;

    // Helper to format status badges
    const renderStatusBadge = (status: AttendanceStatusType) => {
        switch (status) {
            case 'PRESENT':
                return (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-xs font-bold text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Present</span>
                    </span>
                );
            case 'LATE':
                return (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 text-xs font-bold text-amber-400">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Late</span>
                    </span>
                );
            case 'ABSENT':
                return (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-rose-500/10 border border-rose-500/30 px-2.5 py-1 text-xs font-bold text-rose-400">
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Absent</span>
                    </span>
                );
            case 'EXCUSED':
                return (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-sky-500/10 border border-sky-500/30 px-2.5 py-1 text-xs font-bold text-sky-400">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        <span>Excused</span>
                    </span>
                );
            default:
                return null;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Banner */}
            <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 p-5 sm:p-6 shadow-xl backdrop-blur-xl">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md ring-1 ring-white/10">
                                <CalendarCheck className="h-5 w-5" />
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                                    Attendance Manager
                                </h1>
                                <p className="text-xs text-slate-400">
                                    Record individual session attendance, view historical logs, and perform daily roll calls
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Header Controls */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        {/* View Switcher Tabs */}
                        <div className="flex items-center rounded-2xl border border-slate-800 bg-slate-900/80 p-1">
                            <button
                                type="button"
                                onClick={() => setViewMode('LOGS')}
                                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-black transition-all cursor-pointer ${
                                    viewMode === 'LOGS'
                                        ? 'bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] text-white shadow-sm'
                                        : 'text-slate-400 hover:text-white'
                                }`}
                            >
                                <Layers className="h-3.5 w-3.5" />
                                <span>Attendance Logs</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('ROSTER')}
                                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-black transition-all cursor-pointer ${
                                    viewMode === 'ROSTER'
                                        ? 'bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] text-white shadow-sm'
                                        : 'text-slate-400 hover:text-white'
                                }`}
                            >
                                <UserCheck className="h-3.5 w-3.5" />
                                <span>Class Roll Call</span>
                            </button>
                        </div>

                        {/* Sync Button */}
                        <button
                            type="button"
                            onClick={() => loadAttendance(true)}
                            disabled={isRefreshing}
                            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-all cursor-pointer disabled:opacity-50"
                            title="Synchronize records"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-sky-400' : ''}`} />
                            <span className="hidden sm:inline">Sync</span>
                        </button>

                        {/* + Record Attendance Modal Button */}
                        <button
                            type="button"
                            onClick={() => handleOpenRecordModal()}
                            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-4 py-2 text-xs font-black text-white shadow-md shadow-[#0F3B66]/30 hover:opacity-95 transition-all cursor-pointer"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Record Attendance</span>
                        </button>
                    </div>
                </div>

                {/* KPI Metrics Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 mt-5 border-t border-slate-800/80">
                    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-3.5">
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Recorded</div>
                        <div className="text-xl font-black text-white mt-1">{totalRecords}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">Across assigned classes</div>
                    </div>

                    <div className="rounded-2xl border border-emerald-900/40 bg-emerald-950/20 p-3.5">
                        <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center justify-between">
                            <span>Present</span>
                            <span className="text-[10px] font-black bg-emerald-500/20 px-1.5 py-0.2 rounded-md">{presentRate}%</span>
                        </div>
                        <div className="text-xl font-black text-emerald-400 mt-1">{presentCount}</div>
                        <div className="text-[10px] text-emerald-500/70 mt-0.5">On time in class</div>
                    </div>

                    <div className="rounded-2xl border border-amber-900/40 bg-amber-950/20 p-3.5">
                        <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">Late Arrivals</div>
                        <div className="text-xl font-black text-amber-400 mt-1">{lateCount}</div>
                        <div className="text-[10px] text-amber-500/70 mt-0.5">Arrived with delay</div>
                    </div>

                    <div className="rounded-2xl border border-rose-900/40 bg-rose-950/20 p-3.5">
                        <div className="text-[11px] font-bold text-rose-400 uppercase tracking-wider flex items-center justify-between">
                            <span>Absent</span>
                            <span className="text-[10px] font-black bg-rose-500/20 px-1.5 py-0.2 rounded-md">{absentRate}%</span>
                        </div>
                        <div className="text-xl font-black text-rose-400 mt-1">{absentCount}</div>
                        <div className="text-[10px] text-rose-500/70 mt-0.5">{excusedCount} excused</div>
                    </div>
                </div>
            </div>

            {/* VIEW MODE A: ATTENDANCE LOGS (SuperAdmin History Table) */}
            {viewMode === 'LOGS' && (
                <div className="space-y-4">
                    {/* Search & Filter Bar */}
                    <div className="rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 p-4 shadow-xl backdrop-blur-xl space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            {/* Search Input */}
                            <div className="relative">
                                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                                <input
                                    type="text"
                                    placeholder="Search student, code, course..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none transition-all"
                                />
                            </div>

                            {/* Status Filter */}
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value as any);
                                    setCurrentPage(1);
                                }}
                                className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer"
                            >
                                <option value="ALL">All Statuses</option>
                                <option value="PRESENT">Present Only</option>
                                <option value="LATE">Late Only</option>
                                <option value="EXCUSED">Excused Only</option>
                                <option value="ABSENT">Absent Only</option>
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
                                        {cs.class?.name} &bull; {cs.subject?.name} ({cs.subject?.code})
                                    </option>
                                ))}
                            </select>

                            {/* Date Filter */}
                            <div className="flex items-center gap-2">
                                <input
                                    type="date"
                                    value={dateFilter}
                                    onChange={(e) => {
                                        setDateFilter(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all [color-scheme:dark] cursor-pointer"
                                />
                                {dateFilter && (
                                    <button
                                        type="button"
                                        onClick={() => setDateFilter('')}
                                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                                        title="Clear date filter"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Reset Filters Shortcut */}
                        {(searchQuery || statusFilter !== 'ALL' || classSubjectFilter !== 'ALL' || dateFilter) && (
                            <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs text-slate-400">
                                <span>Showing {filteredLogs.length} matching logs</span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setStatusFilter('ALL');
                                        setClassSubjectFilter('ALL');
                                        setDateFilter('');
                                        setCurrentPage(1);
                                    }}
                                    className="text-sky-400 hover:text-sky-300 font-bold cursor-pointer"
                                >
                                    Reset all filters
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Logs Data Table */}
                    <div className="rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 shadow-xl backdrop-blur-xl overflow-hidden">
                        <div className="overflow-x-auto [scrollbar-width:thin]">
                            <table className="w-full min-w-[700px] text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-800 bg-slate-900/90 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                        <th className="py-3 px-5">Student</th>
                                        <th className="py-3 px-4">Class &amp; Subject</th>
                                        <th className="py-3 px-4">Session Date</th>
                                        <th className="py-3 px-4">Attendance Status</th>
                                        <th className="py-3 px-5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/60 text-xs">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={5} className="py-12 text-center text-slate-400">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
                                                    <span>Loading attendance logs...</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : paginatedLogs.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-12 text-center text-slate-500">
                                                No attendance logs found matching current filters.
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedLogs.map((rec) => {
                                            const studentName = `${rec.student?.firstName || ''} ${rec.student?.lastName || ''}`.trim() || 'Unknown Student';
                                            const studentCode = rec.student?.studentCode || 'N/A';
                                            const className = rec.classSubject?.class?.name || 'Class';
                                            const subjectName = rec.classSubject?.subject?.name || 'Subject';
                                            const dateFormatted = rec.date ? new Date(rec.date).toLocaleDateString(undefined, {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric',
                                            }) : 'N/A';

                                            const isUpdating = updatingRecordId === rec.id;

                                            return (
                                                <tr key={rec.id} className="hover:bg-slate-800/30 transition-colors">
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

                                                    <td className="py-3 px-4 font-mono text-slate-300">
                                                        {dateFormatted}
                                                    </td>

                                                    {/* Interactive Status Badge */}
                                                    <td className="py-3 px-4">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleQuickCycleStatus(rec)}
                                                            disabled={isUpdating}
                                                            className="group flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                                                            title="Click to cycle status: Present -> Late -> Excused -> Absent"
                                                        >
                                                            {isUpdating ? (
                                                                <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
                                                            ) : (
                                                                <>
                                                                    {renderStatusBadge(rec.status)}
                                                                    <RotateCcw className="h-3 w-3 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                                </>
                                                            )}
                                                        </button>
                                                    </td>

                                                    {/* Row Actions */}
                                                    <td className="py-3 px-5 text-right whitespace-nowrap">
                                                        <button
                                                            type="button"
                                                            onClick={() => setDeletingRecord(rec)}
                                                            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900/60 text-slate-400 hover:text-rose-400 hover:border-rose-900/50 hover:bg-rose-950/30 transition-all cursor-pointer"
                                                            title="Delete attendance entry"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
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
                        {filteredLogs.length > 0 && (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-900/60 border-t border-slate-800/80 text-xs text-slate-400">
                                <div>
                                    Showing{' '}
                                    <span className="font-bold text-white">
                                        {(currentPage - 1) * pageSize + 1}
                                    </span>{' '}
                                    to{' '}
                                    <span className="font-bold text-white">
                                        {Math.min(currentPage * pageSize, filteredLogs.length)}
                                    </span>{' '}
                                    of{' '}
                                    <span className="font-bold text-white">
                                        {filteredLogs.length}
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

            {/* VIEW MODE B: CLASS ROLL CALL ROSTER (Daily section register) */}
            {viewMode === 'ROSTER' && (
                <div className="space-y-4">
                    {/* Controls Bar */}
                    <div className="rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 p-5 shadow-xl backdrop-blur-xl space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-base font-black text-white flex items-center gap-2">
                                    <UserCheck className="h-5 w-5 text-sky-400" />
                                    <span>Class Roll Call Register</span>
                                </h2>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    Quickly mark student presence for an entire class period
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleRosterMarkAll('PRESENT')}
                                    className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-900/50 transition-all cursor-pointer"
                                >
                                    All Present
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleRosterMarkAll('ABSENT')}
                                    className="rounded-xl border border-rose-500/30 bg-rose-950/40 px-3 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-900/50 transition-all cursor-pointer"
                                >
                                    All Absent
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-800/80">
                            {/* Class Subject Dropdown */}
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                    Class &amp; Subject
                                </label>
                                <select
                                    value={rosterClassSubjectId}
                                    onChange={(e) => setRosterClassSubjectId(e.target.value)}
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer"
                                >
                                    {classSubjects.length === 0 ? (
                                        <option value="">No classes assigned</option>
                                    ) : (
                                        classSubjects.map((cs) => (
                                            <option key={cs.id} value={cs.id} className="bg-slate-900 text-white">
                                                {cs.class?.name} &bull; {cs.subject?.name} ({cs.subject?.code})
                                            </option>
                                        ))
                                    )}
                                </select>
                            </div>

                            {/* Session Date Picker */}
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                    Session Date
                                </label>
                                <input
                                    type="date"
                                    value={rosterDate}
                                    onChange={(e) => setRosterDate(e.target.value)}
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all [color-scheme:dark] cursor-pointer"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Roster Roll Call Table */}
                    <div className="rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 shadow-xl backdrop-blur-xl overflow-hidden">
                        <div className="overflow-x-auto [scrollbar-width:thin]">
                            <table className="w-full min-w-[650px] text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-800 bg-slate-900/90 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                        <th className="py-3 px-5">Student Roster</th>
                                        <th className="py-3 px-4">Student Code</th>
                                        <th className="py-3 px-5 text-right">Attendance Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/60 text-xs">
                                    {loadingRoster ? (
                                        <tr>
                                            <td colSpan={3} className="py-12 text-center text-slate-400">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
                                                    <span>Synchronizing session roster...</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : rosterEnrolledStudents.length === 0 ? (
                                        <tr>
                                            <td colSpan={3} className="py-12 text-center text-slate-500">
                                                No enrolled students in this class section.
                                            </td>
                                        </tr>
                                    ) : (
                                        rosterEnrolledStudents.map((student) => {
                                            const status = rosterStatuses[student.id] || 'PRESENT';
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
                                                                    {student.phoneNumber || 'No contact phone'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="py-3 px-4 font-mono font-bold text-slate-300">
                                                        {student.studentCode}
                                                    </td>

                                                    {/* Status Radio Buttons */}
                                                    <td className="py-3 px-5 text-right whitespace-nowrap">
                                                        <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setRosterStatuses((prev) => ({
                                                                        ...prev,
                                                                        [student.id]: 'PRESENT',
                                                                    }))
                                                                }
                                                                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                                                                    status === 'PRESENT'
                                                                        ? 'bg-emerald-600 text-white shadow-xs'
                                                                        : 'text-slate-400 hover:text-emerald-300'
                                                                }`}
                                                            >
                                                                Present
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setRosterStatuses((prev) => ({
                                                                        ...prev,
                                                                        [student.id]: 'LATE',
                                                                    }))
                                                                }
                                                                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                                                                    status === 'LATE'
                                                                        ? 'bg-amber-600 text-white shadow-xs'
                                                                        : 'text-slate-400 hover:text-amber-300'
                                                                }`}
                                                            >
                                                                Late
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setRosterStatuses((prev) => ({
                                                                        ...prev,
                                                                        [student.id]: 'EXCUSED',
                                                                    }))
                                                                }
                                                                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                                                                    status === 'EXCUSED'
                                                                        ? 'bg-sky-600 text-white shadow-xs'
                                                                        : 'text-slate-400 hover:text-sky-300'
                                                                }`}
                                                            >
                                                                Excused
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setRosterStatuses((prev) => ({
                                                                        ...prev,
                                                                        [student.id]: 'ABSENT',
                                                                    }))
                                                                }
                                                                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                                                                    status === 'ABSENT'
                                                                        ? 'bg-rose-600 text-white shadow-xs'
                                                                        : 'text-slate-400 hover:text-rose-300'
                                                                }`}
                                                            >
                                                                Absent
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

                        {/* Save Roster Submit Footer */}
                        <div className="p-4 bg-slate-900/60 border-t border-slate-800/80 flex items-center justify-between">
                            <p className="text-xs text-slate-400">
                                Total {rosterEnrolledStudents.length} students in{' '}
                                {currentRosterClassSubject?.class?.name || 'class'}
                            </p>

                            <button
                                type="button"
                                onClick={handleSaveRosterAttendance}
                                disabled={isSavingRoster || rosterEnrolledStudents.length === 0}
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#0F3B66]/30 hover:opacity-90 transition-all cursor-pointer disabled:opacity-50"
                            >
                                {isSavingRoster ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Saving Roll Call...</span>
                                    </>
                                ) : (
                                    <>
                                        <Save className="h-4 w-4" />
                                        <span>Save Roll Call Attendance</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: RECORD ATTENDANCE */}
            {showRecordModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-[#0B0F17] p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white">
                                    <Plus className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Record Attendance Log</h3>
                                    <p className="text-xs text-slate-400">Log attendance for a specific student and class period</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowRecordModal(false)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleRecordSubmit} className="space-y-4">
                            {/* Student Selector */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-300">
                                    Student <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={recordForm.studentId}
                                    onChange={(e) => handleModalStudentChange(e.target.value)}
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

                            {/* Class & Subject Selector */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-300">
                                    Class &amp; Subject <span className="text-rose-400">*</span>
                                </label>
                                <select
                                    value={recordForm.classSubjectId}
                                    onChange={(e) => setRecordForm({ ...recordForm, classSubjectId: e.target.value })}
                                    required
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer"
                                >
                                    <option value="">-- Select Class &amp; Subject --</option>
                                    {availableClassSubjectsInModal.map((cs) => (
                                        <option key={cs.id} value={cs.id} className="bg-slate-900 text-white">
                                            {cs.class?.name} &bull; {cs.subject?.name} ({cs.subject?.code})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Session Date */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-300">
                                    Session Date <span className="text-rose-400">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={recordForm.date}
                                    onChange={(e) => setRecordForm({ ...recordForm, date: e.target.value })}
                                    required
                                    className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all [color-scheme:dark] cursor-pointer"
                                />
                            </div>

                            {/* Status Choice Cards */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-300">
                                    Attendance Status <span className="text-rose-400">*</span>
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    {[
                                        { id: 'PRESENT', label: 'Present', icon: CheckCircle2, color: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/30' },
                                        { id: 'LATE', label: 'Late', icon: Clock, color: 'text-amber-400 border-amber-500/40 bg-amber-950/30' },
                                        { id: 'EXCUSED', label: 'Excused', icon: ShieldAlert, color: 'text-sky-400 border-sky-500/40 bg-sky-950/30' },
                                        { id: 'ABSENT', label: 'Absent', icon: XCircle, color: 'text-rose-400 border-rose-500/40 bg-rose-950/30' },
                                    ].map((opt) => {
                                        const isSelected = recordForm.status === opt.id;
                                        const Icon = opt.icon;
                                        return (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setRecordForm({ ...recordForm, status: opt.id as any })}
                                                className={`flex items-center gap-2 rounded-xl p-3 border text-xs font-bold transition-all cursor-pointer text-left ${
                                                    isSelected
                                                        ? `${opt.color} ring-1 ring-white/20 shadow-md`
                                                        : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
                                                }`}
                                            >
                                                <Icon className="h-4 w-4 shrink-0" />
                                                <span>{opt.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-800/80">
                                <button
                                    type="button"
                                    onClick={() => setShowRecordModal(false)}
                                    className="rounded-xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmittingRecord}
                                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2 text-xs font-bold text-white shadow-md shadow-[#0F3B66]/30 hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmittingRecord ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Submitting...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check className="h-4 w-4" />
                                            <span>Save Attendance Log</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: DELETE CONFIRMATION */}
            {deletingRecord && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-[#0B0F17] p-6 shadow-2xl space-y-4">
                        <div className="flex items-center gap-3 text-rose-400">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-950/50 border border-rose-800/50">
                                <Trash2 className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-black text-white">Delete Attendance Record</h3>
                                <p className="text-xs text-slate-400">Are you sure you want to remove this log?</p>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3 text-xs space-y-1">
                            <div className="text-white font-bold">
                                {deletingRecord.student?.firstName} {deletingRecord.student?.lastName}
                            </div>
                            <div className="text-slate-400">
                                {deletingRecord.classSubject?.subject?.name} &bull; {deletingRecord.classSubject?.class?.name}
                            </div>
                            <div className="text-slate-500 font-mono">
                                Date: {new Date(deletingRecord.date).toLocaleDateString()} &bull; Status: {deletingRecord.status}
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-2.5 pt-3">
                            <button
                                type="button"
                                onClick={() => setDeletingRecord(null)}
                                className="rounded-xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteRecord}
                                disabled={isDeleting}
                                className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 transition-all cursor-pointer disabled:opacity-50"
                            >
                                {isDeleting ? (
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

export default TeacherAttendanceManager;
