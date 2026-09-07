"use client";

import React from 'react';
import Link from 'next/link';
import {
    Search,
    UserPlus,
    RefreshCw,
    Shield,
    Bell,
    CheckCircle2,
    Clock,
    X,
    PanelLeft
} from 'lucide-react';

interface SuperAdminHeaderProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    onOpenAddUser?: () => void;
    onRefresh: () => void;
    isRefreshing: boolean;
    totalUsersCount: number;
    pendingCount: number;
    title?: string;
    subtitle?: string;
    onToggleSidebar?: () => void;
    isSidebarOpen?: boolean;
}

export const SuperAdminHeader: React.FC<SuperAdminHeaderProps> = ({
    searchQuery,
    onSearchChange,
    onOpenAddUser,
    onRefresh,
    isRefreshing,
    totalUsersCount,
    pendingCount,
    title = "Institutional User Management",
    subtitle = "Oversee all student rosters, faculty credentials, and administrator privileges.",
    onToggleSidebar,
    isSidebarOpen
}) => {
    return (
        <header className="rounded-3xl border border-slate-800/80 bg-[#0F172A]/90 p-5 sm:p-6 shadow-xl backdrop-blur-xl space-y-4 text-white">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                {/* Title & Subtitle */}
                <div>
                    <div className="flex items-center gap-2.5">
                        {onToggleSidebar && (
                            <button
                                type="button"
                                onClick={onToggleSidebar}
                                title={isSidebarOpen ? "Collapse navigation sidebar" : "Open navigation sidebar"}
                                className="p-2 rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                            >
                                <PanelLeft className="h-4 w-4" />
                            </button>
                        )}
                        <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                            {title}
                        </h2>
                        {pendingCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-black text-amber-300 ring-1 ring-amber-500/30 animate-pulse">
                                <Clock className="h-3 w-3" />
                                {pendingCount} Pending Approval
                            </span>
                        )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                        {subtitle}
                    </p>
                </div>

                {/* Primary Action Buttons */}
                <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={isRefreshing}
                        title="Reload directory data"
                        className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer disabled:opacity-50"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 text-slate-400 ${isRefreshing ? 'animate-spin text-[#38bdf8]' : ''}`} />
                        <span className="hidden sm:inline">Refresh</span>
                    </button>

                    <Link
                        href="/users/create"
                        className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0F2942] hover:to-[#0F3B66] transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <UserPlus className="h-4 w-4" />
                        <span>Add New Account</span>
                    </Link>
                </div>
            </div>

            {/* Search and Filter Toolbar */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-3 border-t border-slate-800/80">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search by name, email, student code, or role..."
                        className="w-full rounded-2xl border border-slate-800 bg-[#080C14]/90 pl-10 pr-9 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-[#1D70B8] focus:bg-[#080C14] focus:outline-none focus:ring-4 focus:ring-[#1D70B8]/20 transition-all"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => onSearchChange('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white p-0.5"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>

                <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-2 ml-auto text-xs font-medium text-slate-400">
                    <span>
                        Showing <strong className="font-bold text-white">{totalUsersCount}</strong> registered account{totalUsersCount === 1 ? '' : 's'}
                    </span>
                </div>
            </div>
        </header>
    );
};

export default SuperAdminHeader;
