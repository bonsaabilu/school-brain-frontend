"use client";

import React, { useState } from 'react';
import {
    Users,
    GraduationCap,
    School,
    Shield,
    CheckCircle2,
    Clock,
    XCircle,
    UserCheck,
    MoreVertical,
    Trash2,
    Eye,
    Sparkles,
    AlertCircle,
    Filter,
    ShieldCheck,
    Check,
    Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';
import { SuperAdminTab } from './SuperAdminSidebar';

export interface UserRecord {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'SUPER_ADMIN' | 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';
    isActive: boolean;
    createdAt: string;
    student?: {
        id: string;
        studentCode: string;
        riskScore?: number | null;
        needsSupport?: boolean;
        gender?: string;
        phoneNumber?: string;
    } | null;
    teacher?: {
        id: string;
        phone?: string;
    } | null;
}

interface SuperAdminUserTableProps {
    users: UserRecord[];
    loading: boolean;
    activeTab: SuperAdminTab;
    onSelectTab: (tab: SuperAdminTab) => void;
    searchQuery: string;
    onUserUpdated: () => void;
}

export const SuperAdminUserTable: React.FC<SuperAdminUserTableProps> = ({
    users,
    loading,
    activeTab,
    onSelectTab,
    searchQuery,
    onUserUpdated,
}) => {
    const [processingId, setProcessingId] = useState<string | null>(null);

    // Tab filter mapping
    const filteredUsers = users.filter((user) => {
        // First, check tab constraint
        if (activeTab === 'PENDING_APPROVAL' && user.isActive) return false;
        if (activeTab === 'STUDENTS' && user.role !== 'STUDENT') return false;
        if (activeTab === 'TEACHERS' && user.role !== 'TEACHER') return false;
        if (activeTab === 'ADMINS' && user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') return false;

        // Next, check search query
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
        const email = (user.email || '').toLowerCase();
        const role = (user.role || '').toLowerCase();
        const studentCode = (user.student?.studentCode || '').toLowerCase();

        return (
            fullName.includes(q) ||
            email.includes(q) ||
            role.includes(q) ||
            studentCode.includes(q)
        );
    });

    const pendingCount = users.filter((u) => !u.isActive).length;
    const studentsCount = users.filter((u) => u.role === 'STUDENT').length;
    const teachersCount = users.filter((u) => u.role === 'TEACHER').length;
    const adminsCount = users.filter((u) => u.role === 'ADMIN' || u.role === 'SUPER_ADMIN').length;

    // Handle 1-Click Approve and Activate
    const handleApprove = async (userId: string, userName: string) => {
        try {
            setProcessingId(userId);
            await fetchApi(`/users/${userId}/approve`, {
                method: 'PATCH',
            });
            toast.success(`Account for ${userName} approved & activated!`);
            onUserUpdated();
        } catch (error: any) {
            toast.error(error.message || 'Failed to approve user');
        } finally {
            setProcessingId(null);
        }
    };

    // Handle Delete User
    const handleDelete = async (userId: string, userName: string) => {
        if (!confirm(`Are you sure you want to permanently delete account for ${userName}?`)) {
            return;
        }

        try {
            setProcessingId(userId);
            await fetchApi(`/users/${userId}`, {
                method: 'DELETE',
            });
            toast.success(`Account for ${userName} was deleted.`);
            onUserUpdated();
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete user');
        } finally {
            setProcessingId(null);
        }
    };

    // Role badge renderer (Sleek dark glowing badges)
    const renderRoleBadge = (role: string) => {
        switch (role) {
            case 'SUPER_ADMIN':
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/15 text-purple-300 ring-1 ring-purple-500/30 px-2.5 py-0.5 text-[11px] font-bold shadow-2xs">
                        <Shield className="h-3 w-3 text-purple-400" />
                        Super Admin
                    </span>
                );
            case 'ADMIN':
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 text-sky-300 ring-1 ring-blue-500/30 px-2.5 py-0.5 text-[11px] font-bold shadow-2xs">
                        <Shield className="h-3 w-3 text-sky-400" />
                        Admin
                    </span>
                );
            case 'TEACHER':
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30 px-2.5 py-0.5 text-[11px] font-bold shadow-2xs">
                        <School className="h-3 w-3 text-emerald-400" />
                        Teacher
                    </span>
                );
            case 'STUDENT':
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30 px-2.5 py-0.5 text-[11px] font-bold shadow-2xs">
                        <GraduationCap className="h-3 w-3 text-amber-400" />
                        Student
                    </span>
                );
            case 'PARENT':
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/30 px-2.5 py-0.5 text-[11px] font-bold shadow-2xs">
                        <Users className="h-3 w-3 text-indigo-400" />
                        Parent
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded-full bg-slate-800 text-slate-300 px-2.5 py-0.5 text-[11px] font-bold">
                        {role}
                    </span>
                );
        }
    };

    const tabs = [
        { id: 'OVERVIEW' as SuperAdminTab, label: 'All Accounts', count: users.length },
        { id: 'PENDING_APPROVAL' as SuperAdminTab, label: 'Pending Approvals', count: pendingCount, highlight: pendingCount > 0 },
        { id: 'STUDENTS' as SuperAdminTab, label: 'Students', count: studentsCount },
        { id: 'TEACHERS' as SuperAdminTab, label: 'Teachers', count: teachersCount },
        { id: 'ADMINS' as SuperAdminTab, label: 'Admins', count: adminsCount },
    ];

    return (
        <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/95 shadow-xl backdrop-blur-xl overflow-hidden text-slate-100">
            {/* Table Header Filter Tabs */}
            <div className="flex items-center gap-1.5 p-3.5 border-b border-slate-800/80 overflow-x-auto bg-[#080C14]/90">
                {tabs.map((tab) => {
                    const isSelected = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => onSelectTab(tab.id)}
                            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                                isSelected
                                    ? 'bg-slate-800 text-white font-bold border border-slate-700 shadow-xs'
                                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                            }`}
                        >
                            <span>{tab.label}</span>
                            <span
                                className={`rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                                    isSelected
                                        ? 'bg-[#1D70B8] text-white'
                                        : tab.highlight
                                        ? 'bg-rose-500 text-white animate-pulse'
                                        : 'bg-slate-800 text-slate-400 border border-slate-700/60'
                                }`}
                            >
                                {tab.count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Table Content */}
            <div className="overflow-x-auto [scrollbar-width:thin]">
                <table className="w-full text-left border-collapse min-w-[850px]">
                    <thead>
                        <tr className="border-b border-slate-800 bg-slate-900/90 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            <th className="py-3.5 px-5">User Profile &amp; Contact</th>
                            <th className="py-3.5 px-4">Role</th>
                            <th className="py-3.5 px-4">Identifier / Details</th>
                            <th className="py-3.5 px-4">Registered Date</th>
                            <th className="py-3.5 px-4">Status</th>
                            <th className="py-3.5 px-5 text-right">Administrative Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-xs">
                        {loading ? (
                            <tr>
                                <td colSpan={6} className="py-12 text-center text-slate-400">
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <Loader2 className="h-6 w-6 animate-spin text-[#38bdf8]" />
                                        <span className="font-semibold text-slate-400">Loading directory accounts...</span>
                                    </div>
                                </td>
                            </tr>
                        ) : filteredUsers.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="py-16 text-center">
                                    <div className="max-w-xs mx-auto space-y-2">
                                        <div className="h-12 w-12 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-slate-400">
                                            {activeTab === 'PENDING_APPROVAL' ? (
                                                <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                                            ) : (
                                                <Users className="h-6 w-6 text-slate-400" />
                                            )}
                                        </div>
                                        <p className="font-bold text-slate-200">
                                            {activeTab === 'PENDING_APPROVAL'
                                                ? 'No pending approvals!'
                                                : 'No user accounts found'}
                                        </p>
                                        <p className="text-xs text-slate-400">
                                            {activeTab === 'PENDING_APPROVAL'
                                                ? 'All submitted registrations have been reviewed and activated.'
                                                : searchQuery
                                                ? `No results match "${searchQuery}". Try a different search term.`
                                                : 'No users in this category yet.'}
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            filteredUsers.map((user) => {
                                const isBusy = processingId === user.id;
                                const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U';

                                return (
                                    <tr
                                        key={user.id}
                                        className={`transition-colors hover:bg-slate-800/40 ${
                                            !user.isActive ? 'bg-amber-950/20' : ''
                                        }`}
                                    >
                                        {/* Name & Avatar */}
                                        <td className="py-3.5 px-5">
                                             <div className="flex items-center gap-3">
                                                <div
                                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-black text-xs shadow-sm ring-1 ring-white/10 ${
                                                        !user.isActive
                                                            ? 'bg-amber-950/80 text-amber-300 border border-amber-500/30'
                                                            : user.role === 'SUPER_ADMIN'
                                                            ? 'bg-purple-950/80 text-purple-300 border border-purple-500/30'
                                                            : user.role === 'TEACHER'
                                                            ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/30'
                                                            : user.role === 'STUDENT'
                                                            ? 'bg-blue-950/80 text-sky-300 border border-blue-500/30'
                                                            : 'bg-slate-800 text-slate-300'
                                                    }`}
                                                >
                                                    {initials}
                                                </div>
                                                <div className="flex flex-col overflow-hidden">
                                                    <span className="font-bold text-white truncate">
                                                        {user.firstName} {user.lastName}
                                                    </span>
                                                    <span className="text-[11px] text-slate-400 truncate">
                                                        {user.email}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Role */}
                                        <td className="py-3.5 px-4 whitespace-nowrap">
                                            {renderRoleBadge(user.role)}
                                        </td>

                                        {/* Identifier / Detail */}
                                        <td className="py-3.5 px-4 whitespace-nowrap text-slate-300">
                                            {user.role === 'STUDENT' && user.student?.studentCode ? (
                                                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-900 border border-slate-800 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-300">
                                                    {user.student.studentCode}
                                                </span>
                                            ) : user.role === 'TEACHER' && user.teacher?.phone ? (
                                                <span className="text-slate-400 font-mono text-[11px]">
                                                    {user.teacher.phone}
                                                </span>
                                            ) : (
                                                <span className="text-slate-500 text-[11px]">
                                                    ID: {user.id.slice(0, 8)}...
                                                </span>
                                            )}
                                        </td>

                                        {/* Registered Date */}
                                        <td className="py-3.5 px-4 whitespace-nowrap text-slate-400 text-[11px]">
                                            {user.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric'
                                            }) : 'N/A'}
                                        </td>

                                        {/* Status */}
                                        <td className="py-3.5 px-4 whitespace-nowrap">
                                            {user.isActive ? (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30 px-2.5 py-0.5 text-[11px] font-bold shadow-2xs">
                                                    <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30 px-2.5 py-0.5 text-[11px] font-bold animate-pulse">
                                                    <Clock className="h-3 w-3 text-amber-400" />
                                                    Pending Approval
                                                </span>
                                            )}
                                        </td>

                                        {/* Actions */}
                                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                            <div className="flex items-center justify-end gap-2">
                                                {!user.isActive ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleApprove(user.id, `${user.firstName} ${user.lastName}`)}
                                                        disabled={isBusy}
                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-black text-white shadow-sm hover:bg-emerald-500 transition-all cursor-pointer hover:scale-105 active:scale-95 disabled:opacity-50"
                                                    >
                                                        {isBusy ? (
                                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                        ) : (
                                                            <UserCheck className="h-3.5 w-3.5" />
                                                        )}
                                                        <span>Approve &amp; Activate</span>
                                                    </button>
                                                ) : null}

                                                {/* Delete user button */}
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(user.id, `${user.firstName} ${user.lastName}`)}
                                                    disabled={isBusy}
                                                    title="Remove user account"
                                                    className="p-1.5 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer disabled:opacity-50"
                                                >
                                                    <Trash2 className="h-4 w-4" />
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

            {/* Table Footer Summary */}
            <div className="flex items-center justify-between px-5 py-3 border-t border-slate-800/80 bg-slate-900/60 text-xs text-slate-400">
                <span>
                    Showing <strong className="text-white">{filteredUsers.length}</strong> of <strong className="text-white">{users.length}</strong> accounts
                </span>
                <span className="text-[11px] text-slate-500">
                    School Brain Super Admin Engine v2.4
                </span>
            </div>
        </div>
    );
};

export default SuperAdminUserTable;
