"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    BookOpen,
    Award,
    CalendarCheck,
    Clock,
    UserCheck,
    LogOut,
    PanelLeftClose,
    PanelLeftOpen,
    GraduationCap,
    CheckCircle2,
    Sparkles,
    ShieldAlert,
    ExternalLink,
    HelpCircle,
    Home,
} from 'lucide-react';
import toast from 'react-hot-toast';

export type StudentDashboardTab =
    | 'OVERVIEW'
    | 'SUBJECTS'
    | 'GRADES'
    | 'ATTENDANCE'
    | 'SCHEDULE'
    | 'PROFILE';

interface StudentPortalSidebarProps {
    isOpen: boolean;
    onToggle: () => void;
    activeTab: StudentDashboardTab;
    onSelectTab: (tab: StudentDashboardTab) => void;
    studentName?: string;
    studentCode?: string;
    gradeLevel?: string;
    needsSupport?: boolean | null;
}

export const StudentPortalSidebar: React.FC<StudentPortalSidebarProps> = ({
    isOpen,
    onToggle,
    activeTab,
    onSelectTab,
    studentName = 'Student Learner',
    studentCode = '',
    gradeLevel = 'Enrolled Student',
    needsSupport = false,
}) => {
    const router = useRouter();
    const pathname = usePathname();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        toast.success('Signed out of Student Portal successfully.');
        router.push('/login');
    };

    const navItems: Array<{
        id: StudentDashboardTab;
        label: string;
        icon: React.ElementType;
        badge?: string | null;
        badgeColor?: string;
    }> = [
        {
            id: 'OVERVIEW',
            label: 'Academic Overview',
            icon: LayoutDashboard,
        },
        {
            id: 'SUBJECTS',
            label: 'My Subjects & Faculty',
            icon: BookOpen,
        },
        {
            id: 'GRADES',
            label: 'Grades & Report Card',
            icon: Award,
        },
        {
            id: 'ATTENDANCE',
            label: 'Attendance Tracker',
            icon: CalendarCheck,
        },
        {
            id: 'SCHEDULE',
            label: 'Class Timetable',
            icon: Clock,
        },
        {
            id: 'PROFILE',
            label: 'My Profile & Guardian',
            icon: UserCheck,
        },
    ];

    const initials = studentName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'ST';

    return (
        <>
            {/* Mobile Backdrop Overlay */}
            {isOpen && (
                <div
                    onClick={onToggle}
                    className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden transition-opacity"
                    aria-hidden="true"
                />
            )}

            {/* Persistent Fixed Sidebar */}
            <aside
                className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col border-r border-slate-800/80 bg-[#0B0F17]/95 backdrop-blur-2xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen ? 'w-72 translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-20'
                }`}
            >
                {/* Student Identity Card at top */}
                {isOpen ? (
                    <div className="p-4 mx-3 mt-4 mb-2 rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0F172A] to-[#0B0F17] shadow-lg">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D70B8] to-[#00A8E8] text-white font-black text-sm shadow-md ring-2 ring-sky-500/30">
                                    {initials}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h4 className="text-xs font-black text-white truncate">
                                        {studentName}
                                    </h4>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <span className="font-mono text-[10px] font-bold text-sky-300 bg-sky-950/60 px-1.5 py-0.5 rounded border border-sky-800/40">
                                            {studentCode}
                                        </span>
                                        <span className="text-[10px] text-slate-400 truncate">
                                            {gradeLevel}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Collapse Button */}
                            <button
                                type="button"
                                onClick={onToggle}
                                className="hidden lg:flex rounded-xl p-1 text-slate-500 hover:text-white hover:bg-slate-800/60 transition-colors cursor-pointer shrink-0"
                                title="Collapse sidebar"
                            >
                                <PanelLeftClose className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                            <span className="font-bold text-slate-400">AI Standing:</span>
                            {needsSupport ? (
                                <span className="inline-flex items-center gap-1 font-black text-rose-400 bg-rose-950/40 px-2 py-0.5 rounded-full border border-rose-800/50">
                                    <ShieldAlert className="h-3 w-3" />
                                    Support Recommended
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 font-black text-emerald-300 bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-800/50">
                                    <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                                    On Track
                                </span>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="py-4 flex justify-center border-b border-slate-800/80">
                        <button
                            type="button"
                            onClick={onToggle}
                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D70B8] to-[#00A8E8] text-white font-black text-xs ring-2 ring-sky-500/30 hover:opacity-90 transition-opacity cursor-pointer"
                            title={`${studentName} (${studentCode}) - Click to expand sidebar`}
                        >
                            {initials}
                        </button>
                    </div>
                )}

                {/* 3. Navigation Links List */}
                <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 [scrollbar-width:thin]">
                    {isOpen && (
                        <div className="px-3 pb-1 pt-2">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                                Academic Navigation
                            </span>
                        </div>
                    )}

                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;

                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                    onSelectTab(item.id);
                                    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                                        onToggle();
                                    }
                                }}
                                className={`group relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                                    isActive
                                        ? 'bg-gradient-to-r from-[#1D70B8] to-[#0F3B66] text-white shadow-md shadow-[#1D70B8]/25'
                                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                                } ${!isOpen ? 'lg:justify-center' : ''}`}
                                title={!isOpen ? item.label : undefined}
                            >
                                <Icon
                                    className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-110 ${
                                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-sky-300'
                                    }`}
                                />

                                {isOpen && (
                                    <span className="flex-1 text-left truncate">
                                        {item.label}
                                    </span>
                                )}

                                {isOpen && item.badge && (
                                    <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] font-black text-sky-300 border border-sky-500/30">
                                        {item.badge}
                                    </span>
                                )}
                            </button>
                        );
                    })}

                    {/* Quick Shortcuts */}
                    {isOpen && (
                        <div className="pt-4 mt-4 border-t border-slate-800/80 px-3 pb-1">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                                Quick Actions
                            </span>
                        </div>
                    )}

                    <Link
                        href="/"
                        className={`group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-400 hover:bg-slate-800/60 hover:text-white transition-all ${
                            !isOpen ? 'lg:justify-center' : ''
                        }`}
                        title={!isOpen ? 'Public Home' : undefined}
                    >
                        <Home className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-amber-300" />
                        {isOpen && <span>School Homepage</span>}
                    </Link>
                </div>

                {/* 4. Bottom Footer with Logout */}
                <div className="shrink-0 border-t border-slate-800/80 p-3 bg-slate-900/60">
                    <button
                        type="button"
                        onClick={handleLogout}
                        className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-xs font-bold text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-all cursor-pointer ${
                            !isOpen ? 'lg:justify-center' : ''
                        }`}
                        title="Sign Out"
                    >
                        <LogOut className="h-4 w-4 shrink-0" />
                        {isOpen && <span>Sign Out</span>}
                    </button>
                </div>
            </aside>
        </>
    );
};

export default StudentPortalSidebar;
