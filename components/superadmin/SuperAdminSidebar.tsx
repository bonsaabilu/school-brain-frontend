"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    School,
    GraduationCap,
    Shield,
    Clock,
    Settings,
    LogOut,
    PanelLeftClose,
    PanelLeftOpen,
    BookOpen,
    Layers,
    ChevronRight,
    CalendarCheck,
    UserCheck,
    Award,
} from 'lucide-react';
import toast from 'react-hot-toast';

export type SuperAdminTab = 'OVERVIEW' | 'PENDING_APPROVAL' | 'STUDENTS' | 'TEACHERS' | 'ADMINS' | 'ALL_USERS';

interface SuperAdminSidebarProps {
    isOpen: boolean;
    onToggle: () => void;
    activeTab?: SuperAdminTab;
    onSelectTab?: (tab: SuperAdminTab) => void;
    pendingCount?: number;
    adminName?: string;
    adminEmail?: string;
    onOpenProfile?: () => void;
}

export const SuperAdminSidebar: React.FC<SuperAdminSidebarProps> = ({
    isOpen,
    onToggle,
    activeTab,
    onSelectTab,
    pendingCount = 0,
    adminName = 'Super Administrator',
    adminEmail = 'superadmin@schoolbrain.edu',
    onOpenProfile,
}) => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const currentTab = searchParams?.get('tab') || activeTab;

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        toast.success('Signed out successfully.');
        router.push('/login');
    };

    const mainNavItems = [
        { id: 'OVERVIEW' as SuperAdminTab, label: 'Executive Overview', icon: LayoutDashboard, badge: null, href: '/superadmin' },
        { id: 'PENDING_APPROVAL' as SuperAdminTab, label: 'Pending Approvals', icon: Clock, badge: pendingCount > 0 ? pendingCount : null, alert: true, href: '/superadmin?tab=PENDING_APPROVAL' },
        { id: 'STUDENTS' as SuperAdminTab, label: 'Students Roster', icon: GraduationCap, badge: null, href: '/students' },
        { id: 'TEACHERS' as SuperAdminTab, label: 'Faculty & Teachers', icon: School, badge: null, href: '/teachers' },
        { id: 'ADMINS' as SuperAdminTab, label: 'Administrators & Staff', icon: Shield, badge: null, href: '/superadmin?tab=ADMINS' },
        { id: 'ALL_USERS' as SuperAdminTab, label: 'All Registered Accounts', icon: Users, badge: null, href: '/superadmin?tab=ALL_USERS' },
    ];

    const platformLinks = [
        { label: 'Attendance Tracking', href: '/attendance', icon: CalendarCheck },
        { label: 'Student Enrollments', href: '/enrollments', icon: UserCheck },
        { label: 'Academic Grades', href: '/grades', icon: Award },
        { label: 'Classes & Sections', href: '/classes', icon: Layers },
        { label: 'Curriculum Subjects', href: '/subjects', icon: BookOpen },
        { label: 'System Settings', href: '/settings', icon: Settings },
    ];

    const isLinkActive = (href: string, id?: SuperAdminTab) => {
        if (href === '/superadmin') {
            return pathname === '/superadmin' && (!currentTab || currentTab === 'OVERVIEW');
        }
        if (href.includes('tab=PENDING_APPROVAL')) {
            return pathname === '/superadmin' && currentTab === 'PENDING_APPROVAL';
        }
        if (href.includes('tab=ADMINS')) {
            return pathname === '/superadmin' && currentTab === 'ADMINS';
        }
        if (href.includes('tab=ALL_USERS')) {
            return pathname === '/superadmin' && currentTab === 'ALL_USERS';
        }
        return pathname === href || (href !== '/' && pathname?.startsWith(href));
    };

    const initials = adminName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'SA';

    return (
        <>
            {/* Mobile Backdrop Overlay (Only on small screens when expanded) */}
            {isOpen && (
                <div
                    onClick={onToggle}
                    className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity lg:hidden"
                    aria-hidden="true"
                />
            )}

            {/* Main Sidebar (Fixed directly under header, permanently stuck to the left) */}
            <aside
                className={`fixed top-16 bottom-0 left-0 z-40 flex h-[calc(100vh-4rem)] flex-col justify-between border-r border-slate-800/80 bg-[#080C14]/98 shadow-2xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] backdrop-blur-2xl text-slate-200 ${
                    isOpen
                        ? 'w-72 p-4 translate-x-0'
                        : 'w-20 p-2.5 max-lg:-translate-x-full lg:translate-x-0'
                }`}
            >
                {/* ================= STATE A: FULLY EXPANDED (isOpen === true) ================= */}
                {isOpen ? (
                    <div className="flex flex-col h-full justify-between">
                        <div className="space-y-6 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pr-0.5">
                            {/* Header with Collapse Toggle */}
                            <div className="flex items-center justify-between pb-3.5 border-b border-slate-800/80">
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                                    Super Admin
                                </span>

                                {/* Collapse Button */}
                                <button
                                    type="button"
                                    onClick={onToggle}
                                    title="Collapse Sidebar"
                                    className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800/80 hover:text-white transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1D70B8]/40"
                                >
                                    <PanelLeftClose className="h-4 w-4" />
                                </button>
                            </div>

                            {/* Primary Navigation Views */}
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block mb-2 px-3">
                                    Directory &amp; Governance
                                </span>
                                <nav className="space-y-1">
                                    {mainNavItems.map((item) => {
                                        const Icon = item.icon;
                                        const isActive = isLinkActive(item.href, item.id);
                                        return (
                                            <Link
                                                key={item.id}
                                                href={item.href}
                                                onClick={() => {
                                                    if (onSelectTab) {
                                                        onSelectTab(item.id);
                                                    }
                                                    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                                                        onToggle();
                                                    }
                                                }}
                                                className={`group relative flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                                                    isActive
                                                        ? 'bg-slate-800 text-white font-bold border border-slate-700/80 shadow-xs'
                                                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2.5 truncate">
                                                    <Icon
                                                        className={`h-4 w-4 shrink-0 transition-colors ${
                                                            isActive ? 'text-[#38bdf8]' : 'text-slate-400 group-hover:text-slate-200'
                                                        }`}
                                                    />
                                                    <span className="truncate">{item.label}</span>
                                                </div>

                                                {item.badge !== null && (
                                                    <span
                                                        className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-black ${
                                                            isActive
                                                                ? 'bg-[#E5A93C] text-slate-900 font-extrabold'
                                                                : item.alert
                                                                ? 'bg-rose-500 text-white animate-pulse'
                                                                : 'bg-slate-800 text-slate-300 border border-slate-700'
                                                        }`}
                                                    >
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </Link>
                                        );
                                    })}
                                </nav>
                            </div>

                            {/* Academic Platform Links */}
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block mb-2 px-3">
                                    Academic Configuration
                                </span>
                                <nav className="space-y-1">
                                    {platformLinks.map((link) => {
                                        const Icon = link.icon;
                                        const isActive = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
                                        return (
                                            <Link
                                                key={link.href}
                                                href={link.href}
                                                onClick={() => {
                                                    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                                                        onToggle();
                                                    }
                                                }}
                                                className={`group flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                                                    isActive
                                                        ? 'bg-slate-800 text-white font-bold border border-slate-700/80 shadow-xs'
                                                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <Icon className={`h-4 w-4 ${isActive ? 'text-[#38bdf8]' : 'text-slate-500 group-hover:text-slate-300'}`} />
                                                    <span>{link.label}</span>
                                                </div>
                                                <ChevronRight className={`h-3 w-3 ${isActive ? 'text-[#38bdf8]' : 'text-slate-600 group-hover:text-slate-400'} transition-transform group-hover:translate-x-0.5`} />
                                            </Link>
                                        );
                                    })}
                                </nav>
                            </div>
                        </div>

                        {/* Footer User Profile & Logout Area */}
                        <div className="pt-3 border-t border-slate-800/80 space-y-2">
                            <div
                                onClick={onOpenProfile}
                                className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/60 transition-all cursor-pointer group border border-transparent hover:border-slate-800"
                            >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-xs font-black text-white shadow-sm ring-1 ring-white/10">
                                    {initials}
                                </div>
                                <div className="flex flex-col overflow-hidden text-left">
                                    <span className="text-xs font-bold text-slate-200 group-hover:text-white truncate transition-colors">
                                        {adminName}
                                    </span>
                                    <span className="text-[10px] text-slate-400 truncate">
                                        {adminEmail}
                                    </span>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs font-bold text-slate-300 hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400 transition-all cursor-pointer"
                            >
                                <LogOut className="h-3.5 w-3.5" />
                                <span>Sign Out of Console</span>
                            </button>
                        </div>
                    </div>
                ) : (
                    /* ================= STATE B: COLLAPSED MINI-RAIL (Stuck to Left, isOpen === false) ================= */
                    <div className="flex flex-col h-full justify-between items-center py-1">
                        {/* Top: Expand Toggle Button */}
                        <div className="flex items-center justify-center w-full pb-3 border-b border-slate-800/80">
                            <button
                                type="button"
                                onClick={onToggle}
                                title="Expand Sidebar"
                                className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/90 text-slate-300 hover:bg-slate-800 hover:text-white hover:border-[#1D70B8]/40 transition-all cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1D70B8]/40"
                            >
                                <PanelLeftOpen className="h-4 w-4 text-[#38bdf8]" />
                            </button>
                        </div>

                        {/* Middle: Icon Nav Items */}
                        <div className="space-y-2 py-2 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden flex flex-col items-center w-full">
                            {mainNavItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = isLinkActive(item.href, item.id);
                                return (
                                    <Link
                                        key={item.id}
                                        href={item.href}
                                        onClick={() => {
                                            if (onSelectTab) {
                                                onSelectTab(item.id);
                                            }
                                        }}
                                        title={item.label}
                                        className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-all cursor-pointer ${
                                            isActive
                                                ? 'bg-slate-800 text-[#38bdf8] border border-slate-700 shadow-md ring-1 ring-[#38bdf8]/30'
                                                : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4 shrink-0" />
                                        {item.badge !== null && (
                                            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[#080C14] animate-pulse" />
                                        )}
                                    </Link>
                                );
                            })}

                            <div className="h-px w-8 bg-slate-800 my-1" />

                            {platformLinks.map((link) => {
                                const Icon = link.icon;
                                const isActive = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        title={link.label}
                                        className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
                                            isActive
                                                ? 'bg-slate-800 text-[#38bdf8] border border-slate-700 shadow-md ring-1 ring-[#38bdf8]/30'
                                                : 'text-slate-500 hover:bg-slate-800/60 hover:text-slate-200'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4" />
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Bottom: Avatar & Sign Out Icon */}
                        <div className="flex flex-col items-center gap-2 pt-3 border-t border-slate-800/80 w-full">
                            <button
                                type="button"
                                onClick={onOpenProfile}
                                title={`${adminName} (${adminEmail})`}
                                className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-xs font-black text-white shadow-sm ring-1 ring-white/10 hover:scale-105 transition-all cursor-pointer"
                            >
                                {initials}
                            </button>

                            <button
                                type="button"
                                onClick={handleLogout}
                                title="Sign Out of Console"
                                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30 transition-all cursor-pointer"
                            >
                                <LogOut className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>
                )}
            </aside>
        </>
    );
};

export default SuperAdminSidebar;
