"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    BookOpen,
    Users,
    CalendarCheck,
    Award,
    UserCheck,
    LogOut,
    PanelLeftClose,
    School,
    GraduationCap,
    Home,
    Layers,
    Sparkles,
    X,
} from 'lucide-react';
import toast from 'react-hot-toast';

export type TeacherDashboardTab =
    | 'OVERVIEW'
    | 'CLASSES'
    | 'STUDENTS'
    | 'ATTENDANCE'
    | 'GRADES'
    | 'PROFILE';

interface TeacherPortalSidebarProps {
    isOpen: boolean;
    onToggle: () => void;
    activeTab: TeacherDashboardTab;
    onSelectTab: (tab: TeacherDashboardTab) => void;
    teacherName?: string;
    teacherEmail?: string;
    assignedClassesCount?: number;
    assignedSubjectsCount?: number;
}

export const TeacherPortalSidebar: React.FC<TeacherPortalSidebarProps> = ({
    isOpen,
    onToggle,
    activeTab,
    onSelectTab,
    teacherName = 'Faculty Instructor',
    teacherEmail = 'teacher@schoolbrain.edu',
    assignedClassesCount = 0,
    assignedSubjectsCount = 0,
}) => {
    const router = useRouter();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        toast.success('Signed out of Faculty Portal successfully.');
        router.push('/login');
    };

    const navItems: Array<{
        id: TeacherDashboardTab;
        label: string;
        icon: React.ElementType;
        badge?: string | number | null;
    }> = [
        {
            id: 'OVERVIEW',
            label: 'Teaching Overview',
            icon: LayoutDashboard,
        },
        {
            id: 'CLASSES',
            label: 'My Classes & Subjects',
            icon: BookOpen,
            badge: assignedSubjectsCount > 0 ? assignedSubjectsCount : null,
        },
        {
            id: 'STUDENTS',
            label: 'Student Rosters & AI Risk',
            icon: Users,
        },
        {
            id: 'ATTENDANCE',
            label: 'Mark Attendance',
            icon: CalendarCheck,
        },
        {
            id: 'GRADES',
            label: 'Gradebook & Evaluations',
            icon: Award,
        },
        {
            id: 'PROFILE',
            label: 'Faculty Dossier',
            icon: UserCheck,
        },
    ];

    const initials = teacherName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'FC';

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
                {/* Teacher Profile Card at Top */}
                {isOpen ? (
                    <div className="p-4 mx-3 mt-4 mb-2 rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0F172A] to-[#0B0F17] shadow-lg">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D70B8] to-[#00A8E8] text-white font-black text-sm shadow-md ring-2 ring-sky-500/30">
                                    {initials}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h4 className="text-xs font-black text-white truncate">
                                        {teacherName}
                                    </h4>
                                    <p className="text-[10px] text-slate-400 truncate">
                                        {teacherEmail}
                                    </p>
                                </div>
                            </div>

                            {/* Collapse Button on Desktop */}
                            <button
                                type="button"
                                onClick={onToggle}
                                className="hidden lg:flex rounded-xl p-1 text-slate-500 hover:text-white hover:bg-slate-800/60 transition-colors cursor-pointer shrink-0"
                                title="Collapse sidebar"
                            >
                                <PanelLeftClose className="h-4 w-4" />
                            </button>

                            {/* Close Button on Mobile & Tablet */}
                            <button
                                type="button"
                                onClick={onToggle}
                                className="lg:hidden flex rounded-xl p-1 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                                title="Close sidebar"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                            <span className="font-bold text-slate-400">Faculty Role:</span>
                            <span className="inline-flex items-center gap-1 font-black text-sky-300 bg-sky-950/60 px-2 py-0.5 rounded-full border border-sky-800/40">
                                <School className="h-3 w-3 text-sky-400" />
                                <span>Instructor</span>
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className="py-4 flex justify-center border-b border-slate-800/80">
                        <button
                            type="button"
                            onClick={onToggle}
                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D70B8] to-[#00A8E8] text-white font-black text-xs ring-2 ring-sky-500/30 hover:opacity-90 transition-opacity cursor-pointer"
                            title={`${teacherName} - Click to expand sidebar`}
                        >
                            {initials}
                        </button>
                    </div>
                )}

                {/* Navigation Links List */}
                <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 [scrollbar-width:thin]">
                    {isOpen && (
                        <div className="px-3 pb-1 pt-2">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                                Faculty Navigation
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

                                {isOpen && item.badge !== undefined && item.badge !== null && (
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
                                Institutional Access
                            </span>
                        </div>
                    )}

                    <Link
                        href="/"
                        className={`group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-400 hover:bg-slate-800/60 hover:text-white transition-all ${
                            !isOpen ? 'lg:justify-center' : ''
                        }`}
                        title={!isOpen ? 'School Homepage' : undefined}
                    >
                        <Home className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-amber-300" />
                        {isOpen && <span>School Homepage</span>}
                    </Link>
                </div>

                {/* Bottom Footer with Logout */}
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

export default TeacherPortalSidebar;
