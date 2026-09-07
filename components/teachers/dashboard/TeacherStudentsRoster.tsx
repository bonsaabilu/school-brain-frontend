"use client";

import React, { useState, useMemo } from 'react';
import {
    Users,
    Search,
    Filter,
    AlertTriangle,
    CheckCircle2,
    ShieldAlert,
    Phone,
    CalendarCheck,
    Award,
    Sparkles,
    X,
    ArrowRight,
    Info,
    UserCheck,
    Clock,
} from 'lucide-react';
import { AssignedClassSubject } from './TeacherClassesGrid';
import { TeacherDashboardTab } from './TeacherPortalSidebar';

interface TeacherStudentsRosterProps {
    classSubjects: AssignedClassSubject[];
    onNavigateTab: (tab: TeacherDashboardTab, classSubjectId?: string) => void;
}

export const TeacherStudentsRoster: React.FC<TeacherStudentsRosterProps> = ({
    classSubjects = [],
    onNavigateTab,
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL');
    const [filterAlertedOnly, setFilterAlertedOnly] = useState<boolean>(false);
    const [selectedStandingFilter, setSelectedStandingFilter] = useState<'ALL' | 'ALERTED' | 'ON_TRACK'>('ALL');

    // State for viewing student AI diagnosis modal
    const [diagnosingStudent, setDiagnosingStudent] = useState<any | null>(null);

    // Extract unique classes
    const availableClasses = useMemo(() => {
        const map = new Map<string, string>();
        classSubjects.forEach((cs) => {
            if (cs.class?.id && cs.class?.name) {
                map.set(cs.class.id, cs.class.name);
            }
        });
        return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
    }, [classSubjects]);

    // Flatten and deduplicate students across all assigned classes
    const allStudents = useMemo(() => {
        const studentMap = new Map<string, {
            student: any;
            className: string;
            classId: string;
            classSubjectId: string;
            subjectName: string;
        }>();

        classSubjects.forEach((cs) => {
            const className = cs.class?.name || 'Class Section';
            const classId = cs.class?.id || '';
            const subjectName = cs.subject?.name || 'Subject';
            const enrollments = cs.class?.enrollments || [];

            enrollments.forEach((e) => {
                if (e.student?.id && !studentMap.has(e.student.id)) {
                    studentMap.set(e.student.id, {
                        student: e.student,
                        className,
                        classId,
                        classSubjectId: cs.id,
                        subjectName,
                    });
                }
            });
        });

        return Array.from(studentMap.values());
    }, [classSubjects]);

    // Count students needing support
    const needsSupportCount = useMemo(() => {
        return allStudents.filter((s) => s.student.needsSupport).length;
    }, [allStudents]);

    const onTrackCount = allStudents.length - needsSupportCount;

    // Filtered students
    const filteredStudents = useMemo(() => {
        return allStudents.filter(({ student, classId }) => {
            const matchesClass = selectedClassFilter === 'ALL' || classId === selectedClassFilter;

            // Alert filter checks both the quick-toggle button and the standing filter dropdown
            let matchesAlert = true;
            if (filterAlertedOnly || selectedStandingFilter === 'ALERTED') {
                matchesAlert = Boolean(student.needsSupport);
            } else if (selectedStandingFilter === 'ON_TRACK') {
                matchesAlert = !student.needsSupport;
            }

            const searchLower = searchTerm.toLowerCase().trim();
            const fullName = `${student.firstName || ''} ${student.lastName || ''}`.toLowerCase();
            const matchesSearch =
                !searchLower ||
                fullName.includes(searchLower) ||
                (student.studentCode && student.studentCode.toLowerCase().includes(searchLower)) ||
                (student.phoneNumber && student.phoneNumber.includes(searchLower));

            return matchesClass && matchesAlert && matchesSearch;
        });
    }, [allStudents, selectedClassFilter, filterAlertedOnly, selectedStandingFilter, searchTerm]);

    // Toggle Alert Filter Handler
    const handleToggleAlertFilter = () => {
        if (filterAlertedOnly) {
            setFilterAlertedOnly(false);
            setSelectedStandingFilter('ALL');
        } else {
            setFilterAlertedOnly(true);
            setSelectedStandingFilter('ALERTED');
        }
    };

    // Reset to all students
    const handleResetAllFilters = () => {
        setFilterAlertedOnly(false);
        setSelectedStandingFilter('ALL');
        setSelectedClassFilter('ALL');
        setSearchTerm('');
    };

    return (
        <div className="space-y-6">
            {/* Header & Filter Controls */}
            <div className="rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 p-5 shadow-xl backdrop-blur-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-base font-black text-white flex items-center gap-2">
                            <Users className="h-5 w-5 text-sky-400" />
                            <span>Student Rosters &amp; Academic Diagnosis</span>
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                            Monitor student engagement, contact details, and predictive AI support flags
                        </p>
                    </div>

                    {/* Alert & Active Roster Badges / Interactive Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                        {needsSupportCount > 0 && (
                            <button
                                type="button"
                                onClick={handleToggleAlertFilter}
                                className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer border ${
                                    filterAlertedOnly || selectedStandingFilter === 'ALERTED'
                                        ? 'border-rose-500 bg-rose-600 text-white shadow-lg shadow-rose-950/60 ring-2 ring-rose-400/50 scale-105'
                                        : 'border-rose-500/30 bg-rose-950/40 text-rose-300 hover:bg-rose-900/50 hover:border-rose-500/60'
                                }`}
                                title={
                                    filterAlertedOnly || selectedStandingFilter === 'ALERTED'
                                        ? 'Click to show all students'
                                        : 'Click to filter and show only alerted students'
                                }
                            >
                                <AlertTriangle
                                    className={`h-3.5 w-3.5 ${
                                        filterAlertedOnly || selectedStandingFilter === 'ALERTED'
                                            ? 'text-white animate-bounce'
                                            : 'text-rose-400'
                                    }`}
                                />
                                <span>{needsSupportCount} Need Academic Support</span>
                                <span
                                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                                        filterAlertedOnly || selectedStandingFilter === 'ALERTED'
                                            ? 'bg-white text-rose-700'
                                            : 'bg-rose-500/20 text-rose-300'
                                    }`}
                                >
                                    {filterAlertedOnly || selectedStandingFilter === 'ALERTED'
                                        ? 'Filtering Active'
                                        : 'Click to Filter'}
                                </span>
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => {
                                setFilterAlertedOnly(false);
                                setSelectedStandingFilter('ALL');
                            }}
                            className={`inline-flex items-center rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                                !filterAlertedOnly && selectedStandingFilter === 'ALL'
                                    ? 'bg-slate-800 border-sky-500/40 text-sky-300 shadow-sm'
                                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                            }`}
                            title="Show all active enrolled students"
                        >
                            <span>{allStudents.length} Total Roster</span>
                        </button>
                    </div>
                </div>

                {/* Filter Controls Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800/80">
                    {/* Search Input */}
                    <div className="sm:col-span-2 relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search by student name, admission code, phone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded-xl border border-slate-800 bg-slate-900/90 pl-10 pr-4 py-2 text-xs font-bold text-white placeholder-slate-500 focus:border-[#1D70B8] focus:outline-none transition-all"
                        />
                    </div>

                    {/* Class Filter */}
                    <div>
                        <select
                            value={selectedClassFilter}
                            onChange={(e) => setSelectedClassFilter(e.target.value)}
                            className="w-full rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-bold text-white focus:border-[#1D70B8] focus:outline-none transition-all cursor-pointer"
                        >
                            <option value="ALL">All Class Sections ({allStudents.length})</option>
                            {availableClasses.map((c) => (
                                <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Academic Standing Filter Dropdown */}
                    <div>
                        <select
                            value={selectedStandingFilter}
                            onChange={(e) => {
                                const val = e.target.value as any;
                                setSelectedStandingFilter(val);
                                setFilterAlertedOnly(val === 'ALERTED');
                            }}
                            className={`w-full rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                                selectedStandingFilter === 'ALERTED'
                                    ? 'border-rose-500/50 bg-rose-950/50 text-rose-300'
                                    : 'border-slate-800 bg-slate-900/90 text-white focus:border-[#1D70B8]'
                            }`}
                        >
                            <option value="ALL">All Standings ({allStudents.length})</option>
                            <option value="ALERTED" className="text-rose-400 bg-slate-900 font-bold">
                                ⚠️ Alerted Only ({needsSupportCount})
                            </option>
                            <option value="ON_TRACK" className="text-emerald-400 bg-slate-900 font-bold">
                                ✅ On Track Only ({onTrackCount})
                            </option>
                        </select>
                    </div>
                </div>

                {/* Active Alert Filter Notice Banner */}
                {(filterAlertedOnly || selectedStandingFilter === 'ALERTED') && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-rose-500/40 bg-rose-950/30 text-xs text-rose-200">
                        <div className="flex items-center gap-2">
                            <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />
                            <span>
                                <strong>Alert Filter Active:</strong> Showing {filteredStudents.length} student{filteredStudents.length === 1 ? '' : 's'} flagged by AI as needing academic intervention.
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={handleResetAllFilters}
                            className="inline-flex items-center gap-1 font-bold text-rose-300 hover:text-white underline cursor-pointer"
                        >
                            <X className="h-3 w-3" />
                            <span>Show all students</span>
                        </button>
                    </div>
                )}
            </div>

            {/* Students Table */}
            <div className="rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 shadow-xl backdrop-blur-xl overflow-hidden">
                <div className="overflow-x-auto [scrollbar-width:thin]">
                    <table className="w-full min-w-[700px] text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-800 bg-slate-900/90 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                <th className="py-3 px-5">Student Learner</th>
                                <th className="py-3 px-4">Admission Code</th>
                                <th className="py-3 px-4">Class Section</th>
                                <th className="py-3 px-4">Contact Phone</th>
                                <th className="py-3 px-4">AI Risk Standing</th>
                                <th className="py-3 px-5 text-right">Quick Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-xs">
                            {filteredStudents.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-14 text-center text-slate-500">
                                        <div className="max-w-xs mx-auto space-y-2">
                                            <Users className="h-8 w-8 text-slate-600 mx-auto" />
                                            <p className="font-bold text-slate-300">
                                                {filterAlertedOnly || selectedStandingFilter === 'ALERTED'
                                                    ? 'No alerted students found!'
                                                    : 'No students found matching current filters.'}
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                {filterAlertedOnly || selectedStandingFilter === 'ALERTED'
                                                    ? 'All students in this section are currently on track.'
                                                    : 'Try searching for a different name or clearing filters.'}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={handleResetAllFilters}
                                                className="mt-2 text-xs font-bold text-sky-400 hover:text-sky-300 cursor-pointer"
                                            >
                                                Reset filters
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredStudents.map(({ student, className, classSubjectId, subjectName }) => {
                                    const fullName = `${student.firstName || ''} ${student.lastName || ''}`.trim();
                                    const riskScore = student.riskScore ? Math.round(student.riskScore * 100) : null;
                                    const isAlerted = Boolean(student.needsSupport);

                                    return (
                                        <tr
                                            key={student.id}
                                            className={`transition-colors ${
                                                isAlerted
                                                    ? 'bg-rose-950/15 hover:bg-rose-950/30'
                                                    : 'hover:bg-slate-800/30'
                                            }`}
                                        >
                                            <td className="py-3 px-5">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-bold text-xs ring-1 ring-white/10 ${
                                                            isAlerted
                                                                ? 'bg-rose-900/60 text-rose-300 ring-rose-500/30'
                                                                : 'bg-slate-800 text-sky-300'
                                                        }`}
                                                    >
                                                        {fullName.slice(0, 2).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-white block">
                                                            {fullName}
                                                        </span>
                                                        {isAlerted && (
                                                            <span className="text-[10px] text-rose-400 font-bold flex items-center gap-1">
                                                                <AlertTriangle className="h-3 w-3" />
                                                                <span>Intervention Required</span>
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="py-3 px-4 font-mono font-bold text-sky-400">
                                                {student.studentCode}
                                            </td>

                                            <td className="py-3 px-4 font-bold text-slate-300">
                                                {className}
                                            </td>

                                            <td className="py-3 px-4 font-mono text-slate-400">
                                                {student.phoneNumber || 'N/A'}
                                            </td>

                                            {/* AI Risk Standing Badge */}
                                            <td className="py-3 px-4">
                                                {isAlerted ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDiagnosingStudent({
                                                                student,
                                                                className,
                                                                classSubjectId,
                                                                subjectName,
                                                            })
                                                        }
                                                        className="inline-flex items-center gap-1.5 rounded-lg bg-rose-950/60 px-2.5 py-1 text-[10px] font-bold text-rose-300 border border-rose-800/50 hover:bg-rose-900/60 transition-colors cursor-pointer"
                                                        title="Click to view AI Diagnostic Report"
                                                    >
                                                        <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                                                        <span>
                                                            Needs Support {riskScore ? `(${riskScore}%)` : ''}
                                                        </span>
                                                        <Info className="h-3 w-3 text-rose-400/80" />
                                                    </button>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-950/40 px-2.5 py-1 text-[10px] font-bold text-emerald-300 border border-emerald-800/40">
                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                        <span>On Track</span>
                                                    </span>
                                                )}
                                            </td>

                                            {/* Quick Actions */}
                                            <td className="py-3 px-5 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => onNavigateTab('ATTENDANCE', classSubjectId)}
                                                        className="rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1 text-[11px] font-bold text-sky-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
                                                        title="Log or check attendance for this student"
                                                    >
                                                        Attendance
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => onNavigateTab('GRADES', classSubjectId)}
                                                        className="rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1 text-[11px] font-bold text-amber-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
                                                        title="Record or review grades for this student"
                                                    >
                                                        Grades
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

                {/* Table Footer */}
                <div className="p-4 bg-slate-900/60 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
                    <div>
                        Showing <span className="font-bold text-white">{filteredStudents.length}</span> of{' '}
                        <span className="font-bold text-white">{allStudents.length}</span> students across your assigned sections
                    </div>

                    {(filterAlertedOnly || selectedStandingFilter !== 'ALL' || selectedClassFilter !== 'ALL' || searchTerm) && (
                        <button
                            type="button"
                            onClick={handleResetAllFilters}
                            className="text-sky-400 hover:text-sky-300 font-bold cursor-pointer"
                        >
                            Reset filters
                        </button>
                    )}
                </div>
            </div>

            {/* AI DIAGNOSIS MODAL */}
            {diagnosingStudent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="relative w-full max-w-lg rounded-3xl border border-rose-900/50 bg-[#0B0F17] p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-950/60 border border-rose-800/50 text-rose-400">
                                    <AlertTriangle className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">
                                        Academic Intervention Diagnosis
                                    </h3>
                                    <p className="text-xs text-slate-400">
                                        AI Risk Standing &bull; {diagnosingStudent.student?.firstName} {diagnosingStudent.student?.lastName}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDiagnosingStudent(null)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Student Details Card */}
                        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
                            <div className="grid grid-cols-2 gap-3 text-xs">
                                <div>
                                    <span className="text-slate-500 block text-[11px] font-bold uppercase">Admission Code</span>
                                    <span className="font-mono font-bold text-sky-400">{diagnosingStudent.student?.studentCode}</span>
                                </div>
                                <div>
                                    <span className="text-slate-500 block text-[11px] font-bold uppercase">Class Section</span>
                                    <span className="font-bold text-white">{diagnosingStudent.className}</span>
                                </div>
                                <div>
                                    <span className="text-slate-500 block text-[11px] font-bold uppercase">Contact Phone</span>
                                    <span className="font-mono text-slate-300">{diagnosingStudent.student?.phoneNumber || 'No phone provided'}</span>
                                </div>
                                <div>
                                    <span className="text-slate-500 block text-[11px] font-bold uppercase">Risk Index</span>
                                    <span className="font-black text-rose-400">
                                        {diagnosingStudent.student?.riskScore
                                            ? `${Math.round(diagnosingStudent.student.riskScore * 100)}% (Critical Attention)`
                                            : 'Flagged by Teacher Evaluation'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Suggested Faculty Actions */}
                        <div className="space-y-2">
                            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                                Recommended Faculty Next Steps
                            </h4>
                            <div className="space-y-2 text-xs">
                                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
                                    <CalendarCheck className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
                                    <span>Review student's attendance records to detect absenteeism or unexcused lates.</span>
                                </div>
                                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
                                    <Award className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                                    <span>Check latest evaluation scores and provide remedial guidance or makeup assessments.</span>
                                </div>
                            </div>
                        </div>

                        {/* Modal Action Buttons */}
                        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-800">
                            <button
                                type="button"
                                onClick={() => setDiagnosingStudent(null)}
                                className="rounded-xl border border-slate-800 px-4 py-2 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                Close
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    const csId = diagnosingStudent.classSubjectId;
                                    setDiagnosingStudent(null);
                                    onNavigateTab('ATTENDANCE', csId);
                                }}
                                className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-500 transition-all cursor-pointer"
                            >
                                Check Attendance
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    const csId = diagnosingStudent.classSubjectId;
                                    setDiagnosingStudent(null);
                                    onNavigateTab('GRADES', csId);
                                }}
                                className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-500 transition-all cursor-pointer"
                            >
                                Check Grades
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherStudentsRoster;
