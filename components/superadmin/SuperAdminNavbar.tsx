"use client";

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    Menu,
    X,
    User,
    LogOut,
    KeyRound,
    Settings,
    Shield,
    Sparkles,
    ChevronDown,
    Bell,
    CheckCircle2,
    Lock
} from 'lucide-react';
import toast from 'react-hot-toast';

interface SuperAdminNavbarProps {
    onToggleSidebar: () => void;
    isSidebarOpen: boolean;
    adminName?: string;
    adminEmail?: string;
    onOpenProfile: () => void;
    pendingCount?: number;
}

export const SuperAdminNavbar: React.FC<SuperAdminNavbarProps> = ({
    onToggleSidebar,
    isSidebarOpen,
    adminName = "Super Administrator",
    adminEmail = "superadmin@schoolbrain.edu",
    onOpenProfile,
    pendingCount = 0,
}) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    const initials = adminName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'SA';

    // Click outside listener for dropdown
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        setIsDropdownOpen(false);
        localStorage.removeItem('token');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        toast.success('Signed out successfully.');
        router.push('/login');
    };

    return (
        <nav className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 sm:px-6 backdrop-blur-md shadow-xs">
            {/* Left side: Sidebar Toggle & Page Context */}
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onToggleSidebar}
                    aria-label="Toggle navigation sidebar"
                    className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1D70B8]/20"
                >
                    <Menu className="h-5 w-5" />
                </button>

                <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F3B66] text-white p-1.5 shadow-sm sm:hidden">
                        <Image
                            src="/images/logo.png"
                            alt="Logo"
                            width={24}
                            height={24}
                            className="h-full w-full object-contain"
                        />
                    </div>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <span className="text-xs font-black text-slate-900 hidden sm:inline">
                                Super Administrator
                            </span>
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#E5A93C]/15 px-2 py-0.2 text-[10px] font-extrabold uppercase tracking-wide text-[#b87c1c]">
                                <Sparkles className="h-2.5 w-2.5" />
                                Master Console
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right side: Actions & Profile Menu */}
            <div className="flex items-center gap-3">
                {/* Profile Avatar Button & Dropdown */}
                <div className="relative" ref={dropdownRef}>
                    <button
                        type="button"
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        aria-expanded={isDropdownOpen}
                        className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-1.5 sm:px-3 sm:py-1.5 text-left transition-all hover:bg-slate-100 hover:border-slate-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1D70B8]/20"
                    >
                        {/* Avatar */}
                        <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F2942] to-[#1D70B8] text-xs font-black text-white shadow-sm ring-2 ring-white">
                            {initials}
                            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                        </div>

                        {/* Name & Role Text (hidden on small screens) */}
                        <div className="hidden sm:flex flex-col overflow-hidden text-left pr-1">
                            <span className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[120px]">
                                {adminName}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400 leading-tight">
                                Super Admin
                            </span>
                        </div>

                        <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180 text-slate-700' : ''}`} />
                    </button>

                    {/* Profile Dropdown Menu */}
                    {isDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-64 rounded-3xl border border-slate-200 bg-white p-2 shadow-2xl animate-scale-in z-50">
                            {/* Profile Header */}
                            <div className="flex items-center gap-3 p-3 border-b border-slate-100 rounded-2xl bg-gradient-to-r from-slate-50 to-blue-50/20 mb-1">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F2942] to-[#1D70B8] text-sm font-black text-white shadow-sm">
                                    {initials}
                                </div>
                                <div className="flex flex-col overflow-hidden">
                                    <span className="text-xs font-bold text-slate-900 truncate">
                                        {adminName}
                                    </span>
                                    <span className="text-[11px] text-slate-400 truncate">
                                        {adminEmail}
                                    </span>
                                </div>
                            </div>

                            {/* Menu Items */}
                            <div className="space-y-0.5 py-1">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsDropdownOpen(false);
                                        onOpenProfile();
                                    }}
                                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-all cursor-pointer"
                                >
                                    <User className="h-4 w-4 text-[#1D70B8]" />
                                    <span>My Account Profile</span>
                                </button>

                                <Link
                                    href="/change-password"
                                    onClick={() => setIsDropdownOpen(false)}
                                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-all"
                                >
                                    <KeyRound className="h-4 w-4 text-slate-500" />
                                    <span>Change Password</span>
                                </Link>

                                <Link
                                    href="/settings"
                                    onClick={() => setIsDropdownOpen(false)}
                                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-all"
                                >
                                    <Settings className="h-4 w-4 text-slate-500" />
                                    <span>System Settings</span>
                                </Link>
                            </div>

                            {/* Logout Action */}
                            <div className="pt-1 mt-1 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all cursor-pointer"
                                >
                                    <LogOut className="h-4 w-4 text-rose-600" />
                                    <span>Sign Out</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default SuperAdminNavbar;
