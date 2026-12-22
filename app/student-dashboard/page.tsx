"use client";

import React, { useEffect, useState, useMemo, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    StudentPortalSidebar,
    StudentDashboardTab,
} from '@/components/students/StudentPortalSidebar';
import StudentStatCards from '@/components/students/StudentStatCards';
import StudentScheduleCard from '@/components/students/StudentScheduleCard';
import StudentAnnouncementsAndDeadlines from '@/components/students/StudentAnnouncementsAndDeadlines';
import {
    GraduationCap,
    BookOpen,
    Award,
    CalendarCheck,
    Clock,
    UserCheck,
    Download,
    MessageSquare,
    CheckCircle2,
    AlertTriangle,
    Sparkles,
    ShieldAlert,
    Phone,
    Mail,
    MapPin,
    Calendar,
    Users,
    ChevronRight,
    TrendingUp,
    FileText,
    Layers,
    User,
    Loader2,
    RefreshCw,
    Menu,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';
import { RoleGuard } from '@/components/auth/RoleGuard';

export interface StudentProfileData {
    id: string;
    userId?: string | null;
    studentCode: string;
    firstName: string;
    lastName: string;
    dateOfBirth?: string | null;
    gender?: string | null;
    address?: string | null;
    phoneNumber?: string | null;
    needsSupport?: boolean | null;
    riskScore?: number | null;
    user?: {
        id: string;
        email: string;
        isActive: boolean;
        createdAt: string;
    } | null;
    attendances?: Array<{
        id: string;
        date: string;
        status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
        classSubject?: {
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
                phone?: string;
            };
        };
        teacher?: {
            id: string;
            firstName?: string;
            lastName?: string;
            phone?: string;
        };
    }>;
    grades?: Array<{
        id: string;
        score: number;
        maxScore: number;
        term: string;
        createdAt: string;
        classSubject?: {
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
        };
        teacher?: {
            id: string;
            firstName?: string;
            lastName?: string;
        };
    }>;
    enrollments?: Array<{
        id: string;
        classId?: string;
        class?: {
            id: string;
            name: string;
            academicYear?: string;
            teacher?: {
                id: string;
                firstName?: string;
                lastName?: string;
                phone?: string;
            } | null;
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
                    phone?: string;
                    user?: {
                        email?: string;
                    };
                };
            }>;
        };
    }>;
    parents?: Array<{
        relationship: string;
        parent?: {
            id: string;
            firstName: string;
            lastName: string;
            phone?: string | null;
            email?: string | null;
        };
    }>;
}

function StudentDashboardContent() {
    const searchParams = useSearchParams();
    const queryStudentId = searchParams.get('studentId') || searchParams.get('id');

    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeTab, setActiveTab] = useState<StudentDashboardTab>('OVERVIEW');
    const [loading, setLoading] = useState(true);
    const [studentData, setStudentData] = useState<StudentProfileData | null>(null);
    const [availableStudents, setAvailableStudents] = useState<Array<{ id: string; studentCode: string; firstName: string; lastName: string }>>([]);
    const [attendanceFilter, setAttendanceFilter] = useState<'ALL' | 'PRESENT' | 'ABSENT' | 'LATE'>('ALL');

    // Responsive screen width handling
    useEffect(() => {
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setSidebarOpen(false);
        }
    }, []);

    // Load full student profile from backend
    const loadStudentProfile = useCallback(async () => {
        try {
            setLoading(true);
            let targetUserId: string | null = null;
            let targetStudentId: string | null = queryStudentId;
            let userEmail: string | null = null;

            if (typeof window !== 'undefined') {
                const storedUser = localStorage.getItem('user');
                if (storedUser) {
                    try {
                        const parsed = JSON.parse(storedUser);
                        if (parsed.id) targetUserId = parsed.id;
                        if (parsed.email) userEmail = parsed.email;
                        if (parsed.student?.id) targetStudentId = targetStudentId || parsed.student.id;
                    } catch (e) {
                        console.error('Failed to parse user from localStorage', e);
                    }
                }
            }

            let profile: StudentProfileData | null = null;

            // 1. Direct student ID lookup
            if (targetStudentId) {
                try {
                    profile = await fetchApi(`/students/${targetStudentId}`);
                } catch (err) {
                    console.log('Direct student ID lookup failed, attempting user ID lookup...');
                }
            }

            // 2. User ID lookup
            if (!profile && targetUserId) {
                try {
                    profile = await fetchApi(`/students/user/${targetUserId}`);
                } catch (err) {
                    console.log('User ID lookup not found, trying email / list fallback...');
                }
            }

            // 3. Fallback: query /students and match or pick first
            const allStudents = await fetchApi('/students').catch(() => []);
            if (Array.isArray(allStudents) && allStudents.length > 0) {
                setAvailableStudents(
                    allStudents.map((s: any) => ({
                        id: s.id,
                        studentCode: s.studentCode,
                        firstName: s.firstName,
                        lastName: s.lastName,
                    }))
                );

                if (!profile) {
                    let matched = allStudents.find(
                        (s: any) =>
                            (userEmail && s.user?.email && s.user.email.toLowerCase() === userEmail.toLowerCase()) ||
                            (targetUserId && s.userId === targetUserId)
                    );
                    if (!matched) {
                        matched = allStudents[0];
                    }
                    if (matched && matched.id) {
                        // Load full nested relations via findOne
                        profile = await fetchApi(`/students/${matched.id}`);
                    }
                }
            }

            if (profile) {
                setStudentData(profile);
            }
        } catch (err: any) {
            console.error('Error loading student profile', err);
            toast.error(err.message || 'Failed to load student profile');
        } finally {
            setLoading(false);
        }
    }, [queryStudentId]);

    useEffect(() => {
        loadStudentProfile();
    }, [loadStudentProfile]);

    // Student identity details
    const studentFullName = useMemo(() => {
        if (!studentData) return 'Student Learner';
        return `${studentData.firstName} ${studentData.lastName}`.trim();
    }, [studentData]);

    const studentCode = studentData?.studentCode || '';
    const primaryEnrollment = studentData?.enrollments?.[0];
    const className = primaryEnrollment?.class?.name || 'Class Section';
    const academicYear = primaryEnrollment?.class?.academicYear || 'Academic Year 2026 - 2027';

    // Homeroom teacher
    const homeroomTeacher = useMemo(() => {
        if (primaryEnrollment?.class?.teacher) {
            const t = primaryEnrollment.class.teacher;
            return `${t.firstName || ''} ${t.lastName || ''}`.trim() || 'Assigned Faculty Advisor';
        }
        if (primaryEnrollment?.class?.classSubjects?.[0]?.teacher) {
            const t = primaryEnrollment.class.classSubjects[0].teacher;
            return `${t.firstName || ''} ${t.lastName || ''}`.trim() || 'Assigned Faculty Advisor';
        }
        return 'Assigned Faculty Advisor';
    }, [primaryEnrollment]);

    // Enrolled class subjects
    const enrolledSubjects = useMemo(() => {
        return primaryEnrollment?.class?.classSubjects || [];
    }, [primaryEnrollment]);

    // Calculate real Attendance Rate
    const attendanceStats = useMemo(() => {
        const records = studentData?.attendances || [];
        if (records.length === 0) {
            return {
                rateStr: '0%',
                rateNum: 0,
                presentCount: 0,
                absentCount: 0,
                total: 0,
                hasData: false,
            };
        }
        const present = records.filter((a) => a.status === 'PRESENT' || a.status === 'LATE').length;
        const absent = records.filter((a) => a.status === 'ABSENT').length;
        const total = records.length;
        const percentage = Math.round((present / total) * 100);
        return {
            rateStr: `${percentage}%`,
            rateNum: percentage,
            presentCount: present,
            absentCount: absent,
            total,
            hasData: true,
        };
    }, [studentData?.attendances]);

    // Calculate real GPA and Grade Average from backend marks
    const gradeStats = useMemo(() => {
        const grades = studentData?.grades || [];
        if (grades.length === 0) {
            return {
                gpa: 'N/A',
                avgPct: 0,
                totalEvaluations: 0,
                hasGrades: false,
            };
        }
        let totalPct = 0;
        grades.forEach((g) => {
            const max = g.maxScore > 0 ? g.maxScore : 100;
            totalPct += (g.score / max) * 100;
        });
        const avg = Math.round(totalPct / grades.length);
        const gpa = Math.min(4.0, Math.max(1.0, Number(((avg / 100) * 4.0).toFixed(2))));
        return {
            gpa,
            avgPct: avg,
            totalEvaluations: grades.length,
            hasGrades: true,
        };
    }, [studentData?.grades]);

    // Helper for letter grades
    const getLetter = (pct: number) => {
        if (pct >= 95) return { letter: 'A+', color: 'text-emerald-400 bg-emerald-950/60 border-emerald-500/40' };
        if (pct >= 90) return { letter: 'A', color: 'text-emerald-300 bg-emerald-950/40 border-emerald-600/30' };
        if (pct >= 85) return { letter: 'B+', color: 'text-sky-300 bg-sky-950/40 border-sky-600/30' };
        if (pct >= 80) return { letter: 'B', color: 'text-sky-400 bg-sky-950/30 border-sky-700/30' };
        if (pct >= 75) return { letter: 'C+', color: 'text-amber-300 bg-amber-950/40 border-amber-600/30' };
        if (pct >= 70) return { letter: 'C', color: 'text-amber-400 bg-amber-950/30 border-amber-700/30' };
        return { letter: 'D', color: 'text-rose-400 bg-rose-950/40 border-rose-600/30' };
    };

    const handleDownloadTranscript = () => {
        toast.success(`Official Transcript PDF generated for ${studentFullName} (${studentCode || 'STU'})`, {
            icon: '📄',
            duration: 4500,
        });
    };

    return (
        <div className="relative min-h-screen bg-[#080C14] text-slate-100 flex antialiased selection:bg-[#1D70B8] selection:text-white overflow-x-hidden">
            {/* Ambient Dark Gradient Accents */}
            <div
                className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(29,112,184,0.12),rgba(8,12,20,0))]"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none fixed top-0 right-0 h-[450px] w-[450px] -translate-y-1/4 translate-x-1/4 rounded-full bg-gradient-to-br from-blue-600/10 via-sky-500/5 to-transparent blur-3xl"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none fixed bottom-0 left-1/4 h-[500px] w-[500px] translate-y-1/3 rounded-full bg-gradient-to-tr from-[#E5A93C]/8 via-indigo-600/5 to-transparent blur-3xl"
                aria-hidden="true"
            />

            {/* Dedicated Left Student Sidebar */}
            <StudentPortalSidebar
                isOpen={sidebarOpen}
                onToggle={() => setSidebarOpen((prev) => !prev)}
                activeTab={activeTab}
                onSelectTab={(tab) => setActiveTab(tab)}
                studentName={studentFullName}
                studentCode={studentCode}
                gradeLevel={className}
                needsSupport={studentData?.needsSupport}
            />

            {/* Main Content Area */}
            <div
                className={`relative z-10 flex-1 flex flex-col min-w-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    sidebarOpen ? 'lg:pl-72' : 'lg:pl-20'
                }`}
            >
                {/* Mobile Menu Toggle Button (only when sidebar is collapsed on mobile) */}
                <div className="lg:hidden p-4 pb-0 flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(true)}
                        className="rounded-xl p-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                        title="Open menu"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                    <span className="text-xs font-mono font-bold text-sky-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                        {studentCode}
                    </span>
                </div>

                {/* Main Tabbed Viewport */}
                <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20">
                    {loading && !studentData ? (
                        <div className="flex flex-col items-center justify-center py-28 space-y-3">
                            <Loader2 className="h-9 w-9 animate-spin text-sky-400" />
                            <p className="text-sm font-bold text-slate-300">
                                Connecting to School Brain Academic System...
                            </p>
                            <p className="text-xs text-slate-500">
                                Retrieving student enrollment, enrolled class subjects, and grades
                            </p>
                        </div>
                    ) : (
                        <>

                            {/* ================= TAB 1: OVERVIEW ================= */}
                            {activeTab === 'OVERVIEW' && (
                                <div className="space-y-6">
                                    {/* Compact Overview Title */}
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h1 className="text-lg sm:text-xl font-black text-white tracking-tight">
                                                Academic Overview
                                            </h1>
                                            <p className="text-xs text-slate-400">
                                                {className} &bull; {academicYear}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={loadStudentProfile}
                                            disabled={loading}
                                            title="Refresh student records"
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
                                        >
                                            <RefreshCw className={`h-3.5 w-3.5 text-sky-400 ${loading ? 'animate-spin' : ''}`} />
                                            <span className="hidden sm:inline">Refresh</span>
                                        </button>
                                    </div>

                                    {/* Stat Cards Grid */}
                                    <StudentStatCards
                                        gpa={gradeStats.gpa}
                                        gpaScale={4.0}
                                        attendanceRate={attendanceStats.rateStr}
                                        presentDays={attendanceStats.presentCount}
                                        totalDays={attendanceStats.total}
                                        enrolledSubjectsCount={enrolledSubjects.length}
                                        pendingAssignmentsCount={gradeStats.totalEvaluations}
                                        hasGrades={gradeStats.hasGrades}
                                        hasAttendance={attendanceStats.hasData}
                                    />

                                    {/* Main Content Grid: Schedule & Attendance */}
                                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                        {/* Left (7 cols): Enrolled Curriculum Subjects with Teachers */}
                                        <div className="lg:col-span-7 rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 p-6 shadow-xl backdrop-blur-xl">
                                            <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/15 text-sky-400">
                                                        <BookOpen className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-sm font-black text-white">
                                                            Enrolled Class Subjects
                                                        </h3>
                                                        <p className="text-[11px] text-slate-400">
                                                            Curriculum subjects assigned to {className}
                                                        </p>
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => setActiveTab('SUBJECTS')}
                                                    className="text-xs font-bold text-sky-400 hover:text-sky-300 hover:underline flex items-center gap-1 cursor-pointer"
                                                >
                                                    <span>View All</span>
                                                    <ChevronRight className="h-3.5 w-3.5" />
                                                </button>
                                            </div>

                                            <div className="divide-y divide-slate-800/60 mt-3">
                                                {enrolledSubjects.length === 0 ? (
                                                    <div className="py-8 text-center text-xs text-slate-500">
                                                        No curriculum subjects enrolled in this section yet.
                                                    </div>
                                                ) : (
                                                    enrolledSubjects.map((cs) => {
                                                        const subjectName = cs.subject?.name || 'Academic Subject';
                                                        const subjectCode = cs.subject?.code || 'SUB-100';
                                                        const teacherName = cs.teacher
                                                            ? `${cs.teacher.firstName || ''} ${cs.teacher.lastName || ''}`.trim()
                                                            : 'Assigned Instructor';

                                                        return (
                                                            <div
                                                                key={cs.id}
                                                                className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-800/30 px-3 rounded-2xl transition-colors"
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <div className="h-9 w-9 rounded-xl bg-slate-800 flex items-center justify-center text-xs font-black text-sky-300 font-mono">
                                                                        {subjectCode.slice(0, 3)}
                                                                    </div>
                                                                    <div>
                                                                        <h4 className="text-xs font-bold text-white">
                                                                            {subjectName}
                                                                        </h4>
                                                                        <p className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                                                                            <span className="font-mono text-slate-400">
                                                                                {subjectCode}
                                                                            </span>
                                                                            <span>•</span>
                                                                            <span>Instructor: {teacherName}</span>
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                <span className="inline-flex items-center rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 px-2 py-1 text-[10px] font-bold">
                                                                    Active Enrolled
                                                                </span>
                                                            </div>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        </div>

                                        {/* Right (5 cols): AI Standing & Advisor Support */}
                                        <div className="lg:col-span-5 rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 p-6 shadow-xl backdrop-blur-xl flex flex-col justify-between">
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
                                                            <Sparkles className="h-4 w-4" />
                                                        </div>
                                                        <div>
                                                            <h3 className="text-sm font-black text-white">
                                                                AI Academic Standing
                                                            </h3>
                                                            <p className="text-[11px] text-slate-400">
                                                                Machine Learning Risk Model
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div
                                                    className={`p-4 rounded-2xl border ${
                                                        studentData?.needsSupport
                                                            ? 'border-rose-500/40 bg-rose-950/20'
                                                            : 'border-emerald-500/40 bg-emerald-950/20'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-bold text-slate-300">
                                                            Status Diagnosis
                                                        </span>
                                                        {studentData?.needsSupport ? (
                                                            <span className="inline-flex items-center gap-1 font-black text-rose-400 text-xs">
                                                                <ShieldAlert className="h-4 w-4" />
                                                                Support Recommended
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 font-black text-emerald-300 text-xs">
                                                                <CheckCircle2 className="h-4 w-4" />
                                                                On Track (Low Risk)
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                                                        {studentData?.needsSupport
                                                            ? 'Our predictive model indicates that extra tutoring or academic support is advised to stay ahead of upcoming term evaluations.'
                                                            : 'Student attendance streak and academic marks indicate excellent progress and mastery across class subjects.'}
                                                    </p>
                                                    {studentData?.riskScore !== null && studentData?.riskScore !== undefined && (
                                                        <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                                                            <span>Risk Probability:</span>
                                                            <span className={studentData.needsSupport ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                                                                {(studentData.riskScore * 100).toFixed(1)}%
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Advisor Card */}
                                                <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-2">
                                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                                        Appointed Academic Advisor
                                                    </span>
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <p className="text-xs font-bold text-white">
                                                                {homeroomTeacher}
                                                            </p>
                                                            <p className="text-[10px] text-slate-400">
                                                                Homeroom Faculty Lead
                                                            </p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                toast.success(
                                                                    `Advising message thread initiated with ${homeroomTeacher}.`
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-1 rounded-xl bg-[#1D70B8] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#155a96] transition-all cursor-pointer shadow-xs"
                                                        >
                                                            <MessageSquare className="h-3 w-3" />
                                                            <span>Message</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                                                <span>Live Sync: Active</span>
                                                <span className="font-mono text-sky-400">AI Service 8001</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Daily Timetable Card connected with real enrolled subjects */}
                                    <StudentScheduleCard
                                        enrolledSubjects={enrolledSubjects}
                                        className={className}
                                    />

                                    {/* Announcements & Deadlines */}
                                    <StudentAnnouncementsAndDeadlines
                                        enrolledSubjects={enrolledSubjects}
                                    />
                                </div>
                            )}

                            {/* ================= TAB 2: MY SUBJECTS & FACULTY ================= */}
                            {activeTab === 'SUBJECTS' && (
                                <div className="space-y-6">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95">
                                        <div>
                                            <h2 className="text-base font-black text-white">
                                                My Curriculum Subjects &amp; Instructors
                                            </h2>
                                            <p className="text-xs text-slate-400">
                                                Curriculum subjects enrolled for {className} ({academicYear})
                                            </p>
                                        </div>

                                        <span className="inline-flex items-center rounded-xl bg-blue-500/15 border border-blue-500/30 text-sky-300 px-3 py-1 text-xs font-bold">
                                            {enrolledSubjects.length} Active Subjects
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {enrolledSubjects.length === 0 ? (
                                            <div className="col-span-2 py-16 text-center text-slate-500 bg-[#0B0F17]/95 rounded-3xl border border-slate-800/80">
                                                No curriculum subjects found for this class section.
                                            </div>
                                        ) : (
                                            enrolledSubjects.map((cs) => {
                                                const subjectName = cs.subject?.name || 'Academic Subject';
                                                const subjectCode = cs.subject?.code || 'SUB-100';
                                                const teacher = cs.teacher;
                                                const teacherName = teacher
                                                    ? `${teacher.firstName || ''} ${teacher.lastName || ''}`.trim()
                                                    : 'Faculty Instructor';

                                                return (
                                                    <div
                                                        key={cs.id}
                                                        className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 p-6 shadow-xl backdrop-blur-xl hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
                                                    >
                                                        <div>
                                                            <div className="flex items-start justify-between gap-3">
                                                                <div className="flex items-center gap-3">
                                                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white font-black text-sm ring-1 ring-white/10 shadow-md">
                                                                        <BookOpen className="h-5 w-5 text-sky-300" />
                                                                    </div>
                                                                    <div>
                                                                        <h3 className="text-sm font-black text-white">
                                                                            {subjectName}
                                                                        </h3>
                                                                        <span className="font-mono text-xs font-bold text-sky-400">
                                                                            {subjectCode}
                                                                        </span>
                                                                    </div>
                                                                </div>

                                                                <span className="rounded-full bg-emerald-500/15 text-emerald-300 px-2.5 py-0.5 text-[10px] font-black border border-emerald-500/30">
                                                                    Enrolled
                                                                </span>
                                                            </div>

                                                            <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2 text-xs">
                                                                <div className="flex items-center justify-between text-slate-400">
                                                                    <span>Appointed Teacher:</span>
                                                                    <span className="font-bold text-white">
                                                                        {teacherName}
                                                                    </span>
                                                                </div>
                                                                {teacher?.phone && (
                                                                    <div className="flex items-center justify-between text-slate-400">
                                                                        <span>Faculty Contact:</span>
                                                                        <span className="font-mono text-slate-300">
                                                                            {teacher.phone}
                                                                        </span>
                                                                    </div>
                                                                )}
                                                                <div className="flex items-center justify-between text-slate-400">
                                                                    <span>Class Division:</span>
                                                                    <span className="font-bold text-slate-300">
                                                                        {className}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    toast.success(
                                                                        `Syllabus for ${subjectName} will open.`
                                                                    )
                                                                }
                                                                className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                                                            >
                                                                <FileText className="h-3.5 w-3.5 text-sky-400" />
                                                                <span>View Syllabus</span>
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    toast(`Email opened for ${teacherName}`, {
                                                                        icon: '✉️',
                                                                    })
                                                                }
                                                                className="inline-flex items-center gap-1 text-xs font-bold text-sky-400 hover:underline cursor-pointer"
                                                            >
                                                                <Mail className="h-3.5 w-3.5" />
                                                                <span>Contact Teacher</span>
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* ================= TAB 3: GRADES & REPORT CARD ================= */}
                            {activeTab === 'GRADES' && (
                                <div className="space-y-6">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95">
                                        <div>
                                            <h2 className="text-base font-black text-white">
                                                Official Academic Grades &amp; Report Card
                                            </h2>
                                            <p className="text-xs text-slate-400">
                                                Performance records for {studentFullName} • Cumulative GPA:{' '}
                                                <span className="font-bold text-emerald-400">
                                                    {gradeStats.hasGrades ? `${gradeStats.gpa} / 4.0` : 'Pending Evaluations'}
                                                </span>
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={handleDownloadTranscript}
                                            className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#0F3B66]/30 hover:opacity-90 transition-all cursor-pointer self-start sm:self-auto"
                                        >
                                            <Download className="h-4 w-4" />
                                            <span>Download Transcript PDF</span>
                                        </button>
                                    </div>

                                    {/* Grades Table */}
                                    <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 shadow-xl backdrop-blur-xl overflow-hidden">
                                        <div className="overflow-x-auto [scrollbar-width:thin]">
                                            <table className="w-full min-w-[700px] text-left border-collapse">
                                                <thead>
                                                    <tr className="border-b border-slate-800 bg-slate-900/90 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                                        <th className="py-3.5 px-5">Subject</th>
                                                        <th className="py-3.5 px-4">Term</th>
                                                        <th className="py-3.5 px-4">Score / Max</th>
                                                        <th className="py-3.5 px-4">Percentage</th>
                                                        <th className="py-3.5 px-4">Grade Letter</th>
                                                        <th className="py-3.5 px-5 text-right">Evaluating Faculty</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-800/60 text-xs">
                                                    {!studentData?.grades || studentData.grades.length === 0 ? (
                                                        <tr>
                                                            <td colSpan={6} className="py-16 text-center text-slate-500">
                                                                No grades recorded for this student yet. Marks will appear once submitted by your teachers.
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        studentData.grades.map((g) => {
                                                            const subjectName =
                                                                g.classSubject?.subject?.name || 'Class Subject';
                                                            const subjectCode =
                                                                g.classSubject?.subject?.code || 'SUB-100';
                                                            const max = g.maxScore > 0 ? g.maxScore : 100;
                                                            const pct = Math.round((g.score / max) * 100);
                                                            const letter = getLetter(pct);
                                                            const teacherName = g.teacher
                                                                ? `${g.teacher.firstName || ''} ${g.teacher.lastName || ''}`.trim()
                                                                : 'Assigned Teacher';

                                                            return (
                                                                <tr
                                                                    key={g.id}
                                                                    className="hover:bg-slate-800/40 transition-colors"
                                                                >
                                                                    <td className="py-3.5 px-5">
                                                                        <div className="font-bold text-white">
                                                                            {subjectName}
                                                                        </div>
                                                                        <div className="text-[10px] font-mono text-slate-400">
                                                                            {subjectCode}
                                                                        </div>
                                                                    </td>
                                                                    <td className="py-3.5 px-4 whitespace-nowrap">
                                                                        <span className="font-bold text-sky-300 bg-sky-950/40 border border-sky-800/40 px-2 py-0.5 rounded-lg text-[10px]">
                                                                            {g.term}
                                                                        </span>
                                                                    </td>
                                                                    <td className="py-3.5 px-4 whitespace-nowrap font-mono font-bold text-white">
                                                                        {g.score} / {max}
                                                                    </td>
                                                                    <td className="py-3.5 px-4 whitespace-nowrap">
                                                                        <div className="flex items-center gap-2">
                                                                            <div className="w-16 h-2 rounded-full bg-slate-800 overflow-hidden">
                                                                                <div
                                                                                    className={`h-full rounded-full ${
                                                                                        pct >= 85
                                                                                            ? 'bg-emerald-500'
                                                                                            : pct >= 70
                                                                                            ? 'bg-amber-500'
                                                                                            : 'bg-rose-500'
                                                                                    }`}
                                                                                    style={{ width: `${pct}%` }}
                                                                                />
                                                                            </div>
                                                                            <span className="font-mono text-xs font-bold text-white">
                                                                                {pct}%
                                                                            </span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="py-3.5 px-4 whitespace-nowrap">
                                                                        <span
                                                                            className={`inline-flex items-center justify-center font-black px-2.5 py-0.5 rounded-lg border text-xs shadow-2xs ${letter.color}`}
                                                                        >
                                                                            {letter.letter}
                                                                        </span>
                                                                    </td>
                                                                    <td className="py-3.5 px-5 text-right whitespace-nowrap text-slate-300 font-medium">
                                                                        {teacherName}
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ================= TAB 4: ATTENDANCE TRACKER ================= */}
                            {activeTab === 'ATTENDANCE' && (
                                <div className="space-y-6">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95">
                                        <div>
                                            <h2 className="text-base font-black text-white">
                                                Attendance Log &amp; Presence Records
                                            </h2>
                                            <p className="text-xs text-slate-400">
                                                Presence Rate:{' '}
                                                <span className="font-bold text-emerald-400">
                                                    {attendanceStats.hasData ? attendanceStats.rateStr : 'Pending Records'}
                                                </span>{' '}
                                                • {attendanceStats.presentCount} sessions attended of {attendanceStats.total}
                                            </p>
                                        </div>

                                        {/* Status Filter */}
                                        <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold">
                                            <button
                                                type="button"
                                                onClick={() => setAttendanceFilter('ALL')}
                                                className={`rounded-xl px-3 py-1.5 transition-all cursor-pointer ${
                                                    attendanceFilter === 'ALL'
                                                        ? 'bg-slate-800 text-white shadow-xs'
                                                        : 'text-slate-400 hover:text-white'
                                                }`}
                                            >
                                                All
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setAttendanceFilter('PRESENT')}
                                                className={`rounded-xl px-3 py-1.5 transition-all cursor-pointer ${
                                                    attendanceFilter === 'PRESENT'
                                                        ? 'bg-emerald-600 text-white shadow-xs'
                                                        : 'text-emerald-400 hover:bg-emerald-500/10'
                                                }`}
                                            >
                                                Present
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setAttendanceFilter('ABSENT')}
                                                className={`rounded-xl px-3 py-1.5 transition-all cursor-pointer ${
                                                    attendanceFilter === 'ABSENT'
                                                        ? 'bg-rose-600 text-white shadow-xs'
                                                        : 'text-rose-400 hover:bg-rose-500/10'
                                                }`}
                                            >
                                                Absent
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setAttendanceFilter('LATE')}
                                                className={`rounded-xl px-3 py-1.5 transition-all cursor-pointer ${
                                                    attendanceFilter === 'LATE'
                                                        ? 'bg-amber-600 text-white shadow-xs'
                                                        : 'text-amber-400 hover:bg-amber-500/10'
                                                }`}
                                            >
                                                Late
                                            </button>
                                        </div>
                                    </div>

                                    {/* Attendance Table */}
                                    <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 shadow-xl backdrop-blur-xl overflow-hidden">
                                        <div className="overflow-x-auto [scrollbar-width:thin]">
                                            <table className="w-full min-w-[650px] text-left border-collapse">
                                                <thead>
                                                    <tr className="border-b border-slate-800 bg-slate-900/90 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                                        <th className="py-3.5 px-5">Date</th>
                                                        <th className="py-3.5 px-4">Subject</th>
                                                        <th className="py-3.5 px-4">Status</th>
                                                        <th className="py-3.5 px-5 text-right">Recorded By</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-800/60 text-xs">
                                                    {(() => {
                                                        const records = (studentData?.attendances || []).filter((a) => {
                                                            if (attendanceFilter === 'ALL') return true;
                                                            return a.status === attendanceFilter;
                                                        });

                                                        if (records.length === 0) {
                                                            return (
                                                                <tr>
                                                                    <td colSpan={4} className="py-16 text-center text-slate-500">
                                                                        No attendance records found matching the filter.
                                                                    </td>
                                                                </tr>
                                                            );
                                                        }

                                                        return records.map((a) => {
                                                            const subjectName =
                                                                a.classSubject?.subject?.name || 'Class Session';
                                                            const teacherName =
                                                                a.teacher?.firstName ||
                                                                a.classSubject?.teacher?.firstName
                                                                    ? `${
                                                                          a.teacher?.firstName ||
                                                                          a.classSubject?.teacher?.firstName
                                                                      } ${
                                                                          a.teacher?.lastName ||
                                                                          a.classSubject?.teacher?.lastName
                                                                      }`.trim()
                                                                    : 'Assigned Teacher';

                                                            const formattedDate = new Intl.DateTimeFormat('en-US', {
                                                                weekday: 'short',
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric',
                                                            }).format(new Date(a.date));

                                                            return (
                                                                <tr
                                                                    key={a.id}
                                                                    className="hover:bg-slate-800/40 transition-colors"
                                                                >
                                                                    <td className="py-3.5 px-5 font-mono font-medium text-white">
                                                                        {formattedDate}
                                                                    </td>
                                                                    <td className="py-3.5 px-4 font-bold text-slate-200">
                                                                        {subjectName}
                                                                    </td>
                                                                    <td className="py-3.5 px-4 whitespace-nowrap">
                                                                        {a.status === 'PRESENT' ? (
                                                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40 px-2.5 py-0.5 text-[11px] font-black">
                                                                                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                                                                                <span>Present</span>
                                                                            </span>
                                                                        ) : a.status === 'LATE' ? (
                                                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40 px-2.5 py-0.5 text-[11px] font-black">
                                                                                <Clock className="h-3 w-3 text-amber-400" />
                                                                                <span>Late</span>
                                                                            </span>
                                                                        ) : a.status === 'EXCUSED' ? (
                                                                            <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40 px-2.5 py-0.5 text-[11px] font-black">
                                                                                <span>Excused</span>
                                                                            </span>
                                                                        ) : (
                                                                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40 px-2.5 py-0.5 text-[11px] font-black">
                                                                                <AlertTriangle className="h-3 w-3 text-rose-400" />
                                                                                <span>Absent</span>
                                                                            </span>
                                                                        )}
                                                                    </td>
                                                                    <td className="py-3.5 px-5 text-right font-medium text-slate-400">
                                                                        {teacherName}
                                                                    </td>
                                                                </tr>
                                                            );
                                                        });
                                                    })()}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ================= TAB 5: CLASS SCHEDULE ================= */}
                            {activeTab === 'SCHEDULE' && (
                                <div className="space-y-6">
                                    <StudentScheduleCard
                                        enrolledSubjects={enrolledSubjects}
                                        className={className}
                                    />
                                </div>
                            )}

                            {/* ================= TAB 6: PROFILE & GUARDIAN ================= */}
                            {activeTab === 'PROFILE' && (
                                <div className="space-y-6">
                                    {/* Personal Identity Dossier */}
                                    <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 p-6 shadow-xl backdrop-blur-xl">
                                        <div className="flex items-center gap-3 pb-4 border-b border-slate-800/80">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-500/15 text-sky-400">
                                                <User className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-black text-white">
                                                    Student Personal Dossier
                                                </h3>
                                                <p className="text-[11px] text-slate-400">
                                                    Official enrollment registration records
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 mt-5 text-xs">
                                            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                                                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                                                    Official Name
                                                </span>
                                                <p className="font-bold text-white text-sm">
                                                    {studentFullName}
                                                </p>
                                            </div>

                                            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                                                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                                                    Student Admission Code
                                                </span>
                                                <p className="font-mono font-bold text-sky-400 text-sm">
                                                    {studentCode || 'Pending Assignment'}
                                                </p>
                                            </div>

                                            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                                                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                                                    Gender
                                                </span>
                                                <p className="font-bold text-white capitalize text-sm">
                                                    {studentData?.gender || 'Not specified'}
                                                </p>
                                            </div>

                                            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                                                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                                                    Date of Birth
                                                </span>
                                                <p className="font-bold text-white text-sm">
                                                    {studentData?.dateOfBirth
                                                        ? new Intl.DateTimeFormat('en-US', {
                                                              month: 'short',
                                                              day: 'numeric',
                                                              year: 'numeric',
                                                          }).format(new Date(studentData.dateOfBirth))
                                                        : 'Not provided'}
                                                </p>
                                            </div>

                                            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                                                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                                                    Residential Address
                                                </span>
                                                <p className="font-bold text-white text-sm truncate">
                                                    {studentData?.address || 'Not provided'}
                                                </p>
                                            </div>

                                            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                                                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                                                    Contact Telephone
                                                </span>
                                                <p className="font-mono font-bold text-slate-200 text-sm">
                                                    {studentData?.phoneNumber || 'Not provided'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Parent / Guardian Information */}
                                    <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 p-6 shadow-xl backdrop-blur-xl">
                                        <div className="flex items-center gap-3 pb-4 border-b border-slate-800/80">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                                                <Users className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-black text-white">
                                                    Connected Parent &amp; Guardian Records
                                                </h3>
                                                <p className="text-[11px] text-slate-400">
                                                    Primary emergency and academic correspondence contacts
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                                            {!studentData?.parents || studentData.parents.length === 0 ? (
                                                <div className="col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/40 text-center text-xs text-slate-500">
                                                    No direct parent profiles linked in database.
                                                </div>
                                            ) : (
                                                studentData.parents.map((p, idx) => {
                                                    const parentObj = p.parent;
                                                    const parentName = parentObj
                                                        ? `${parentObj.firstName} ${parentObj.lastName}`.trim()
                                                        : 'Guardian';

                                                    return (
                                                        <div
                                                            key={idx}
                                                            className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-3"
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <h4 className="text-sm font-black text-white">
                                                                    {parentName}
                                                                </h4>
                                                                <span className="rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 px-2.5 py-0.5 text-[10px] font-black uppercase">
                                                                    {p.relationship || 'Guardian'}
                                                                </span>
                                                            </div>

                                                            <div className="space-y-1.5 text-xs text-slate-400 pt-2 border-t border-slate-800/60">
                                                                {parentObj?.phone && (
                                                                    <div className="flex items-center gap-2">
                                                                        <Phone className="h-3.5 w-3.5 text-sky-400" />
                                                                        <span className="font-mono text-slate-300">
                                                                            {parentObj.phone}
                                                                        </span>
                                                                    </div>
                                                                )}
                                                                {parentObj?.email && (
                                                                    <div className="flex items-center gap-2">
                                                                        <Mail className="h-3.5 w-3.5 text-sky-400" />
                                                                        <span className="text-slate-300">
                                                                            {parentObj.email}
                                                                        </span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}

export default function StudentDashboardPage() {
    return (
        <RoleGuard allowedRoles={['STUDENT', 'ADMIN', 'SUPER_ADMIN']}>
            <Suspense
                fallback={
                    <div className="min-h-screen bg-[#080C14] flex items-center justify-center text-slate-400 text-sm">
                        <Loader2 className="h-6 w-6 animate-spin text-sky-400 mr-2" />
                        <span>Loading Student Portal...</span>
                    </div>
                }
            >
                <StudentDashboardContent />
            </Suspense>
        </RoleGuard>
    );
}