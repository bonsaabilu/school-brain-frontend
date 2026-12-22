"use client";

import React, { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
    Menu,
    X,
    School,
    BookOpen,
    Users,
    CalendarCheck,
    Award,
    RotateCw,
    Sparkles,
    UserCheck,
    GraduationCap,
    ArrowRight,
    AlertCircle,
    CheckCircle2,
    Calendar,
    ChevronDown,
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { fetchApi } from '@/lib/api';
import { RoleGuard } from '@/components/auth/RoleGuard';

import {
    TeacherPortalSidebar,
    TeacherDashboardTab,
} from '@/components/teachers/dashboard/TeacherPortalSidebar';
import { TeacherStatCards } from '@/components/teachers/dashboard/TeacherStatCards';
import {
    TeacherClassesGrid,
    AssignedClassSubject,
    HomeroomClass,
} from '@/components/teachers/dashboard/TeacherClassesGrid';
import { TeacherAttendanceManager } from '@/components/teachers/dashboard/TeacherAttendanceManager';
import { TeacherGradebook } from '@/components/teachers/dashboard/TeacherGradebook';
import { TeacherStudentsRoster } from '@/components/teachers/dashboard/TeacherStudentsRoster';
import { TeacherProfileDossier } from '@/components/teachers/dashboard/TeacherProfileDossier';

function TeacherDashboardInner() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [activeTab, setActiveTab] = useState<TeacherDashboardTab>('OVERVIEW');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Faculty data
    const [teacherData, setTeacherData] = useState<any>(null);
    const [classSubjects, setClassSubjects] = useState<AssignedClassSubject[]>([]);
    const [homeroomClasses, setHomeroomClasses] = useState<HomeroomClass[]>([]);

    // Switcher list for development / testing between teachers in database
    const [allTeachers, setAllTeachers] = useState<any[]>([]);
    const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');

    // Pre-selected ClassSubject ID when routing from quick actions
    const [selectedClassSubjectId, setSelectedClassSubjectId] = useState<string | null>(null);

    // Read initial tab or teacherId from query params
    useEffect(() => {
        const tabParam = searchParams.get('tab')?.toUpperCase() as TeacherDashboardTab;
        if (
            tabParam &&
            ['OVERVIEW', 'CLASSES', 'STUDENTS', 'ATTENDANCE', 'GRADES', 'PROFILE'].includes(tabParam)
        ) {
            setActiveTab(tabParam);
        }

        const queryTeacherId = searchParams.get('teacherId');
        if (queryTeacherId) {
            setSelectedTeacherId(queryTeacherId);
        }
    }, [searchParams]);

    // Handle responsive screen width adjustments
    useEffect(() => {
        if (typeof window !== 'undefined') {
            if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
            }
            const handleResize = () => {
                if (window.innerWidth < 1024) {
                    setIsSidebarOpen(false);
                } else {
                    setIsSidebarOpen(true);
                }
            };
            window.addEventListener('resize', handleResize);
            return () => window.removeEventListener('resize', handleResize);
        }
    }, []);

    // Fetch teachers list and active teacher profile
    const loadFacultyData = useCallback(async (targetId?: string) => {
        try {
            setError(null);

            // Fetch list of all teachers first (to support switching and default lookup)
            let teachersList: any[] = [];
            try {
                const res = await fetchApi<any[]>('/teachers');
                if (Array.isArray(res)) {
                    teachersList = res;
                    setAllTeachers(res);
                }
            } catch (err) {
                console.warn('Could not fetch teacher list:', err);
            }

            // Determine which teacher ID to load
            let activeId = targetId || selectedTeacherId;

            // If not specified, check localStorage for logged-in user
            if (!activeId && typeof window !== 'undefined') {
                try {
                    const storedUserStr = localStorage.getItem('user');
                    if (storedUserStr) {
                        const storedUser = JSON.parse(storedUserStr);
                        if (storedUser?.teacher?.id) {
                            activeId = storedUser.teacher.id;
                        } else if (storedUser?.teacherId) {
                            activeId = storedUser.teacherId;
                        } else if (storedUser?.id) {
                            // Try to look up teacher by userId
                            try {
                                const teacherByUser = await fetchApi<any>(`/teachers/user/${storedUser.id}`);
                                if (teacherByUser?.id) {
                                    activeId = teacherByUser.id;
                                }
                            } catch {
                                // Fallback
                            }
                        }
                    }
                } catch (e) {
                    console.warn('Error reading stored user for teacher:', e);
                }
            }

            // Fallback to first teacher in system if still not determined
            if (!activeId && teachersList.length > 0) {
                activeId = teachersList[0].id;
            }

            if (!activeId) {
                setError('No teacher profiles currently exist in the database. Please create a teacher account first.');
                setLoading(false);
                return;
            }

            setSelectedTeacherId(activeId);

            // Fetch detailed teacher profile with nested relations
            const teacherProfile = await fetchApi<any>(`/teachers/${activeId}`);
            setTeacherData(teacherProfile);
            setClassSubjects(teacherProfile.classSubjects || []);
            setHomeroomClasses(teacherProfile.classes || []);
        } catch (err: any) {
            console.error('Failed to load teacher dashboard data:', err);
            setError(err.message || 'Unable to load teacher data from backend API.');
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    }, [selectedTeacherId]);

    useEffect(() => {
        loadFacultyData();
    }, [loadFacultyData]);

    const handleTeacherSwitch = (newTeacherId: string) => {
        setSelectedTeacherId(newTeacherId);
        setLoading(true);
        setSelectedClassSubjectId(null);
        loadFacultyData(newTeacherId);
        // Update URL query param cleanly without full reload
        router.push(`/teacher-dashboard?teacherId=${newTeacherId}&tab=${activeTab.toLowerCase()}`);
    };

    const handleRefresh = () => {
        setIsRefreshing(true);
        loadFacultyData(selectedTeacherId);
        toast.success('Refreshing teacher records from database...');
    };

    const handleNavigateTab = (tab: TeacherDashboardTab, classSubId?: string) => {
        setActiveTab(tab);
        if (classSubId) {
            setSelectedClassSubjectId(classSubId);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Derived statistics
    const stats = useMemo(() => {
        // Unique assigned classes
        const classIds = new Set<string>();
        classSubjects.forEach((cs) => {
            if (cs.classId) classIds.add(cs.classId);
        });
        homeroomClasses.forEach((hc) => {
            if (hc.id) classIds.add(hc.id);
        });

        // Deduplicated enrolled students
        const studentIds = new Set<string>();
        classSubjects.forEach((cs) => {
            cs.class?.enrollments?.forEach((enr) => {
                if (enr.student?.id) studentIds.add(enr.student.id);
            });
        });
        homeroomClasses.forEach((hc) => {
            hc.enrollments?.forEach((enr) => {
                if (enr.student?.id) studentIds.add(enr.student.id);
            });
        });

        return {
            classesCount: classIds.size,
            subjectsCount: classSubjects.length,
            studentsCount: studentIds.size,
            evaluationsCount: classSubjects.length * 4, // estimate terms recorded
        };
    }, [classSubjects, homeroomClasses]);

    const teacherFullName = teacherData
        ? `${teacherData.firstName || ''} ${teacherData.lastName || ''}`.trim()
        : 'Faculty Instructor';

    const teacherEmail = teacherData?.user?.email || 'teacher@schoolbrain.edu';

    return (
        <div className="relative min-h-screen bg-[#080C14] text-slate-100 flex flex-col antialiased selection:bg-sky-500/30 selection:text-sky-200">
            <Toaster
                position="top-right"
                toastOptions={{
                    style: {
                        background: '#0B0F17',
                        color: '#F8FAFC',
                        border: '1px solid rgba(51, 65, 85, 0.6)',
                        fontSize: '13px',
                    },
                }}
            />

            {/* Dedicated Left Sidebar */}
            <TeacherPortalSidebar
                isOpen={isSidebarOpen}
                onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
                activeTab={activeTab}
                onSelectTab={(tab) => {
                    setActiveTab(tab);
                    setSelectedClassSubjectId(null);
                    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                        setIsSidebarOpen(false);
                    }
                }}
                teacherName={teacherFullName}
                teacherEmail={teacherEmail}
                assignedClassesCount={stats.classesCount}
                assignedSubjectsCount={stats.subjectsCount}
            />

            {/* Main Content Area with dynamic left padding so fixed sidebar NEVER overlaps */}
            <div
                className={`relative z-10 flex-1 flex flex-col min-w-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isSidebarOpen ? 'lg:pl-72' : 'lg:pl-20'
                }`}
            >
                {/* Mobile & Tablet Header Bar (Visible on screens < lg) */}
                <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#0B0F17]/95 border-b border-slate-800/80 sticky top-0 z-30 backdrop-blur-md">
                    <button
                        type="button"
                        onClick={() => setIsSidebarOpen(true)}
                        className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                        aria-label="Open Sidebar Navigation"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                    <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-tr from-sky-600 to-indigo-600 text-white shadow-md">
                            <School className="h-4 w-4" />
                        </div>
                        <span className="font-semibold text-sm text-slate-100">Teacher Portal</span>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-sky-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                        {teacherData?.phone || 'Faculty'}
                    </span>
                </div>

                {/* Dashboard Inner Container */}
                <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6 pb-20">
                    {/* Top Action Bar (Welcome + Faculty Switcher + Refresh) */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-950/70 text-sky-400 border border-sky-500/30">
                                    <Sparkles className="h-3 w-3" />
                                    Faculty Academic Portal
                                </span>
                                <span className="text-xs text-slate-500 font-mono">
                                    Term 2024-2026
                                </span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white mt-1">
                                {activeTab === 'OVERVIEW' && `Welcome, ${teacherFullName}`}
                                {activeTab === 'CLASSES' && 'My Assigned Classes & Curriculum'}
                                {activeTab === 'STUDENTS' && 'Enrolled Students Directory & Support'}
                                {activeTab === 'ATTENDANCE' && 'Daily Attendance Register'}
                                {activeTab === 'GRADES' && 'Academic Evaluation & Gradebook'}
                                {activeTab === 'PROFILE' && 'Faculty Identity Dossier'}
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                                {activeTab === 'OVERVIEW' && 'Monitor your assigned sections, record attendance, and evaluate student academic progress.'}
                                {activeTab === 'CLASSES' && 'Manage your scheduled course subjects, student cohorts, and homeroom allocations.'}
                                {activeTab === 'STUDENTS' && 'Review student details, contact info, and proactive AI risk support flags.'}
                                {activeTab === 'ATTENDANCE' && 'Take roll call, log present/absent statuses, and sync daily class session logs.'}
                                {activeTab === 'GRADES' && 'Input term scores, assign grades, and submit academic assessments to the central registrar.'}
                                {activeTab === 'PROFILE' && 'Official faculty employment credentials, authorization roles, and assigned syllabus.'}
                            </p>
                        </div>

                        {/* Top Right Controls */}
                        <div className="flex items-center gap-2.5 self-start sm:self-center">
                            {/* Switch Teacher Dropdown (Useful for testing between different teachers in DB) */}
                            {allTeachers.length > 1 && (
                                <div className="relative">
                                    <select
                                        value={selectedTeacherId}
                                        onChange={(e) => handleTeacherSwitch(e.target.value)}
                                        className="appearance-none bg-[#0B0F17] text-xs text-slate-200 border border-slate-700/80 rounded-xl px-3 py-2 pr-8 focus:outline-none focus:ring-1 focus:ring-sky-500 cursor-pointer shadow-sm"
                                        title="Switch Faculty Account"
                                    >
                                        {allTeachers.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.firstName} {t.lastName} ({t.user?.email || 'Faculty'})
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                                </div>
                            )}

                            {/* Refresh Button */}
                            <button
                                onClick={handleRefresh}
                                disabled={isRefreshing}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-sm disabled:opacity-50"
                                title="Refresh data from database"
                            >
                                <RotateCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-sky-400' : ''}`} />
                                <span className="hidden sm:inline">Sync</span>
                            </button>
                        </div>
                    </div>

                    {/* Error Banner */}
                    {error && (
                        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-950/20 text-rose-300 text-xs flex items-center gap-3">
                            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                            <div className="flex-1">
                                <p className="font-semibold">Unable to complete request</p>
                                <p className="text-rose-400/80 text-xs mt-0.5">{error}</p>
                            </div>
                            <button
                                onClick={() => loadFacultyData()}
                                className="px-3 py-1 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 rounded-lg text-rose-200 text-xs"
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    {/* Loading Skeleton */}
                    {loading ? (
                        <div className="space-y-6 animate-pulse">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="h-24 rounded-2xl bg-slate-800/40 border border-slate-800" />
                                ))}
                            </div>
                            <div className="h-64 rounded-2xl bg-slate-800/30 border border-slate-800" />
                            <div className="h-48 rounded-2xl bg-slate-800/30 border border-slate-800" />
                        </div>
                    ) : (
                        <>
                            {/* TAB 1: OVERVIEW */}
                            {activeTab === 'OVERVIEW' && (
                                <div className="space-y-6">
                                    {/* 4 Compact Stat Cards */}
                                    <TeacherStatCards
                                        assignedClassesCount={stats.classesCount}
                                        assignedSubjectsCount={stats.subjectsCount}
                                        enrolledStudentsCount={stats.studentsCount}
                                        evaluationsCount={stats.evaluationsCount}
                                    />

                                    {/* Quick Faculty Action Shortcuts */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div
                                            onClick={() => handleNavigateTab('ATTENDANCE')}
                                            className="group cursor-pointer rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 p-5 hover:border-emerald-500/40 transition-all shadow-md hover:shadow-emerald-950/20"
                                        >
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-105 transition-transform">
                                                    <CalendarCheck className="h-5 w-5" />
                                                </div>
                                                <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
                                            </div>
                                            <h3 className="text-sm font-semibold text-slate-100 group-hover:text-emerald-300 transition-colors">
                                                Take Attendance
                                            </h3>
                                            <p className="text-xs text-slate-400 mt-1">
                                                Record roll call for today&apos;s scheduled sessions across your assigned classes.
                                            </p>
                                        </div>

                                        <div
                                            onClick={() => handleNavigateTab('GRADES')}
                                            className="group cursor-pointer rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 p-5 hover:border-sky-500/40 transition-all shadow-md hover:shadow-sky-950/20"
                                        >
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400 group-hover:scale-105 transition-transform">
                                                    <Award className="h-5 w-5" />
                                                </div>
                                                <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-sky-400 group-hover:translate-x-1 transition-all" />
                                            </div>
                                            <h3 className="text-sm font-semibold text-slate-100 group-hover:text-sky-300 transition-colors">
                                                Record Grades
                                            </h3>
                                            <p className="text-xs text-slate-400 mt-1">
                                                Input and calculate midterm, quiz, and final assessment scores for your syllabus.
                                            </p>
                                        </div>

                                        <div
                                            onClick={() => handleNavigateTab('STUDENTS')}
                                            className="group cursor-pointer rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 p-5 hover:border-amber-500/40 transition-all shadow-md hover:shadow-amber-950/20"
                                        >
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 group-hover:scale-105 transition-transform">
                                                    <Users className="h-5 w-5" />
                                                </div>
                                                <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
                                            </div>
                                            <h3 className="text-sm font-semibold text-slate-100 group-hover:text-amber-300 transition-colors">
                                                Student Roster & AI Risk
                                            </h3>
                                            <p className="text-xs text-slate-400 mt-1">
                                                Review enrolled pupils and identify individuals flagged by AI as needing academic assistance.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Classes Preview on Overview */}
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <School className="h-4 w-4 text-sky-400" />
                                                <h2 className="text-sm font-semibold text-slate-200">
                                                    Active Course Assignments
                                                </h2>
                                            </div>
                                            <button
                                                onClick={() => handleNavigateTab('CLASSES')}
                                                className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 font-medium transition-colors"
                                            >
                                                <span>View all</span>
                                                <ArrowRight className="h-3 w-3" />
                                            </button>
                                        </div>

                                        <TeacherClassesGrid
                                            classSubjects={classSubjects}
                                            homeroomClasses={homeroomClasses}
                                            onNavigateTab={handleNavigateTab}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* TAB 2: CLASSES */}
                            {activeTab === 'CLASSES' && (
                                <TeacherClassesGrid
                                    classSubjects={classSubjects}
                                    homeroomClasses={homeroomClasses}
                                    onNavigateTab={handleNavigateTab}
                                />
                            )}

                            {/* TAB 3: STUDENTS */}
                            {activeTab === 'STUDENTS' && (
                                <TeacherStudentsRoster
                                    classSubjects={classSubjects}
                                    onNavigateTab={handleNavigateTab}
                                />
                            )}

                            {/* TAB 4: ATTENDANCE */}
                            {activeTab === 'ATTENDANCE' && (
                                <TeacherAttendanceManager
                                    classSubjects={classSubjects}
                                    initialClassSubjectId={selectedClassSubjectId}
                                />
                            )}

                            {/* TAB 5: GRADES */}
                            {activeTab === 'GRADES' && (
                                <TeacherGradebook
                                    classSubjects={classSubjects}
                                    initialClassSubjectId={selectedClassSubjectId}
                                />
                            )}

                            {/* TAB 6: PROFILE */}
                            {activeTab === 'PROFILE' && (
                                <TeacherProfileDossier
                                    teacherData={teacherData}
                                    classSubjects={classSubjects}
                                    homeroomClasses={homeroomClasses}
                                />
                            )}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}

function TeacherDashboardSkeleton() {
    return (
        <div className="min-h-screen bg-[#080C14] flex items-center justify-center p-6">
            <div className="flex flex-col items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white animate-pulse">
                    <School className="h-5 w-5" />
                </div>
                <p className="text-xs text-slate-400 font-medium">Initializing Faculty Portal...</p>
            </div>
        </div>
    );
}

export default function TeacherDashboardPage() {
    return (
        <RoleGuard allowedRoles={['TEACHER', 'ADMIN', 'SUPER_ADMIN']}>
            <Suspense fallback={<TeacherDashboardSkeleton />}>
                <TeacherDashboardInner />
            </Suspense>
        </RoleGuard>
    );
}