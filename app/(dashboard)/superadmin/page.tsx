"use client";

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    Users,
    GraduationCap,
    School,
    Shield,
    Clock,
    ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';
import { SuperAdminTab } from '@/components/superadmin/SuperAdminSidebar';
import { SuperAdminHeader } from '@/components/superadmin/SuperAdminHeader';
import { SuperAdminUserTable, UserRecord } from '@/components/superadmin/SuperAdminUserTable';
import { StudentsRosterTable } from '@/components/students/StudentsRosterTable';
import { useSidebar } from '@/components/layout/DashboardShell';

function SuperAdminDashboardContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const tabParam = searchParams.get('tab') as SuperAdminTab | null;
    const { isSidebarOpen, toggleSidebar } = useSidebar();

    const [activeTab, setActiveTab] = useState<SuperAdminTab>('OVERVIEW');
    const [searchQuery, setSearchQuery] = useState('');
    const [users, setUsers] = useState<UserRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Synchronize activeTab with URL query parameter
    useEffect(() => {
        if (tabParam && ['OVERVIEW', 'PENDING_APPROVAL', 'STUDENTS', 'TEACHERS', 'ADMINS', 'ALL_USERS'].includes(tabParam)) {
            setActiveTab(tabParam);
        } else if (!tabParam) {
            setActiveTab('OVERVIEW');
        }
    }, [tabParam]);

    // Load users from backend
    const loadUsers = useCallback(async (showToast = false) => {
        try {
            setIsRefreshing(true);
            const data = await fetchApi('/users');
            if (Array.isArray(data)) {
                setUsers(data);
                if (showToast) {
                    toast.success('Directory records synchronized.');
                }
            }
        } catch (error: any) {
            console.error('Failed to load users:', error);
            toast.error(error.message || 'Failed to load directory users.');
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    // Computed Stats
    const totalUsers = users.length;
    const pendingUsers = users.filter((u) => !u.isActive);
    const pendingCount = pendingUsers.length;
    const studentsCount = users.filter((u) => u.role === 'STUDENT').length;
    const teachersCount = users.filter((u) => u.role === 'TEACHER').length;
    const adminsCount = users.filter((u) => u.role === 'ADMIN' || u.role === 'SUPER_ADMIN').length;

    const handleTabChange = (tab: SuperAdminTab) => {
        setActiveTab(tab);
        if (tab === 'OVERVIEW') {
            router.push('/superadmin');
        } else {
            router.push(`/superadmin?tab=${tab}`);
        }
    };

    return (
        <div className="w-full">
            {/* Dashboard Main Content */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                {/* Pending Approvals Callout Banner (if any) */}
                {pendingCount > 0 && (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-3xl border border-amber-500/30 bg-amber-950/30 p-5 shadow-xl backdrop-blur-xl">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md shadow-amber-500/30 animate-bounce">
                                <Clock className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-sm font-black text-amber-300">
                                    {pendingCount} Account Registration{pendingCount > 1 ? 's' : ''} Awaiting Approval
                                </h3>
                                <p className="text-xs text-amber-200/70 mt-0.5">
                                    Newly registered students and teachers require your authorization before they can sign in.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => handleTabChange('PENDING_APPROVAL')}
                            className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-4 py-2.5 text-xs font-black text-slate-950 shadow-sm hover:bg-amber-400 transition-all cursor-pointer whitespace-nowrap"
                        >
                            <span>Review Pending Queue</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                    </div>
                )}

                {/* Key Metrics / Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Total Students Card - Navigates to Students Page */}
                    <div
                        onClick={() => router.push('/students')}
                        className="group cursor-pointer rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl transition-all hover:border-[#1D70B8] hover:bg-[#0F172A] hover:shadow-2xl"
                    >
                        <div className="flex items-center justify-between text-slate-400 group-hover:text-sky-400">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                Total Students
                            </span>
                            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-500/15 text-sky-400 ring-1 ring-blue-500/30">
                                <GraduationCap className="h-5 w-5" />
                            </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                            {loading ? '...' : studentsCount}
                        </div>
                        <span className="text-[11px] font-semibold text-emerald-400 mt-1 block">
                            Active Learners &amp; Enrollees &rarr;
                        </span>
                    </div>

                    {/* Total Teachers Card - Navigates to Teachers Page */}
                    <div
                        onClick={() => router.push('/teachers')}
                        className="group cursor-pointer rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl transition-all hover:border-emerald-500 hover:bg-[#0F172A] hover:shadow-2xl"
                    >
                        <div className="flex items-center justify-between text-slate-400 group-hover:text-emerald-400">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                Faculty &amp; Teachers
                            </span>
                            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                                <School className="h-5 w-5" />
                            </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                            {loading ? '...' : teachersCount}
                        </div>
                        <span className="text-[11px] font-semibold text-slate-400 mt-1 block">
                            Instructional Staff &rarr;
                        </span>
                    </div>

                    {/* Administrators Card */}
                    <div
                        onClick={() => handleTabChange('ADMINS')}
                        className="group cursor-pointer rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-5 shadow-xl backdrop-blur-xl transition-all hover:border-purple-500 hover:bg-[#0F172A] hover:shadow-2xl"
                    >
                        <div className="flex items-center justify-between text-slate-400 group-hover:text-purple-400">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                Admins &amp; Staff
                            </span>
                            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-400 ring-1 ring-purple-500/30">
                                <Shield className="h-5 w-5" />
                            </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                            {loading ? '...' : adminsCount}
                        </div>
                        <span className="text-[11px] font-semibold text-slate-400 mt-1 block">
                            System Privileges
                        </span>
                    </div>

                    {/* Pending Approvals Card */}
                    <div
                        onClick={() => handleTabChange('PENDING_APPROVAL')}
                        className={`group cursor-pointer rounded-3xl border p-5 shadow-xl backdrop-blur-xl transition-all ${
                            pendingCount > 0
                                ? 'border-amber-500/40 bg-amber-950/25 hover:border-amber-400 hover:bg-amber-950/40'
                                : 'border-slate-800/80 bg-[#0B0F17]/90 hover:border-slate-700 hover:bg-[#0F172A]'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                Pending Review
                            </span>
                            <div
                                className={`flex h-9 w-9 items-center justify-center rounded-2xl ${
                                    pendingCount > 0
                                        ? 'bg-amber-500 text-slate-950 font-bold animate-pulse shadow-md shadow-amber-500/30'
                                        : 'bg-slate-800 text-slate-500'
                                }`}
                            >
                                <Clock className="h-5 w-5" />
                            </div>
                        </div>
                        <div
                            className={`text-2xl sm:text-3xl font-black mt-2 ${
                                pendingCount > 0 ? 'text-amber-300' : 'text-white'
                            }`}
                        >
                            {loading ? '...' : pendingCount}
                        </div>
                        <span
                            className={`text-[11px] font-bold mt-1 block ${
                                pendingCount > 0 ? 'text-amber-400' : 'text-slate-400'
                            }`}
                        >
                            {pendingCount > 0 ? 'Requires Action' : 'All Clear'}
                        </span>
                    </div>
                </div>

                {/* Interactive Management Header Toolbar */}
                <SuperAdminHeader
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onRefresh={() => loadUsers(true)}
                    isRefreshing={isRefreshing}
                    totalUsersCount={totalUsers}
                    pendingCount={pendingCount}
                    onToggleSidebar={toggleSidebar}
                    isSidebarOpen={isSidebarOpen}
                />

                {/* Main Roster Table View (Adaptive for Students Directory vs General User Management) */}
                {activeTab === 'STUDENTS' ? (
                    <StudentsRosterTable initialSearch={searchQuery} />
                ) : (
                    <SuperAdminUserTable
                        users={users}
                        loading={loading}
                        activeTab={activeTab}
                        onSelectTab={handleTabChange}
                        searchQuery={searchQuery}
                        onUserUpdated={() => loadUsers(false)}
                    />
                )}
            </main>
        </div>
    );
}

export default function SuperAdminDashboardPage() {
    return (
        <Suspense
            fallback={
                <div className="flex items-center justify-center min-h-[50vh]">
                    <div className="flex items-center gap-3 text-slate-400 text-sm">
                        <span className="h-4 w-4 rounded-full border-2 border-slate-600 border-t-sky-400 animate-spin" />
                        <span>Loading management console...</span>
                    </div>
                </div>
            }
        >
            <SuperAdminDashboardContent />
        </Suspense>
    );
}
