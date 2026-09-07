"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { publicNavigation } from "@/constants/navigation";
import {
    User as UserIcon,
    LogOut,
    KeyRound,
    LayoutDashboard,
    ChevronDown,
    Shield,
    GraduationCap,
    School,
    Sparkles,
    Users
} from "lucide-react";
import toast from "react-hot-toast";

interface UserData {
    id?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    role?: string;
}

export default function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [user, setUser] = useState<UserData | null>(null);
    const pathname = usePathname();
    const router = useRouter();
    const [activePath, setActivePath] = useState<string>("/");
    const headerRef = useRef<HTMLElement>(null);
    const profileDropdownRef = useRef<HTMLDivElement>(null);

    // Read authenticated user from localStorage on mount and route changes
    useEffect(() => {
        const checkAuth = () => {
            if (typeof window !== "undefined") {
                try {
                    const token = localStorage.getItem("token") || localStorage.getItem("accessToken");
                    const storedUser = localStorage.getItem("user");
                    if (token && storedUser) {
                        setUser(JSON.parse(storedUser));
                    } else {
                        setUser(null);
                    }
                } catch (e) {
                    console.error("Auth read error in Header:", e);
                    setUser(null);
                }
            }
        };

        checkAuth();
        window.addEventListener("storage", checkAuth);
        return () => window.removeEventListener("storage", checkAuth);
    }, [pathname]);

    useEffect(() => {
        const updateActivePath = () => {
            setActivePath(window.location.pathname + window.location.hash);
        };
        updateActivePath();
        window.addEventListener("hashchange", updateActivePath);
        return () => window.removeEventListener("hashchange", updateActivePath);
    }, [pathname]);

    // Close menus on click outside or escape key
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
            if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
        }
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsMenuOpen(false);
                setIsProfileOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        setActivePath(href);
        if (href.includes('#')) {
            const hash = href.substring(href.indexOf('#') + 1);
            if (pathname === '/' || pathname === '') {
                const element = document.getElementById(hash);
                if (element) {
                    e.preventDefault();
                    element.scrollIntoView({ behavior: 'smooth' });
                    window.history.pushState(null, '', `#${hash}`);
                }
            }
        }
        setIsMenuOpen(false);
    };

    const handleLogout = () => {
        setIsProfileOpen(false);
        setIsMenuOpen(false);
        localStorage.removeItem("token");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        document.cookie = "accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        setUser(null);
        toast.success("Signed out successfully.");
        router.push("/login");
    };

    const getDashboardHref = (role?: string) => {
        switch (role) {
            case "SUPER_ADMIN":
                return "/superadmin";
            case "STUDENT":
                return "/student-dashboard";
            case "TEACHER":
                return "/teacher-dashboard";
            case "PARENT":
                return "/parents";
            default:
                return "/dashboard";
        }
    };

    const getRoleLabel = (role?: string) => {
        switch (role) {
            case "SUPER_ADMIN":
                return "Super Admin";
            case "ADMIN":
                return "Administrator";
            case "TEACHER":
                return "Teacher";
            case "STUDENT":
                return "Student";
            case "PARENT":
                return "Parent";
            default:
                return "Member";
        }
    };

    const userFullName = user
        ? `${user.firstName || ""}`.trim() + (user.lastName ? ` ${user.lastName}` : "") || user.email || "User"
        : "";

    const userInitials = user
        ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || "U"
        : "U";

    // Determine if on home / public landing page
    const isHomePage = pathname === "/" || pathname === "" || pathname?.startsWith("/#");

    return (
        <header
            ref={headerRef}
            className={`fixed top-0 left-0 right-0 z-50 h-16 w-full backdrop-blur-xl transition-colors duration-200 ${
                isHomePage
                    ? "bg-white/95 border-b border-slate-200/80 shadow-xs text-slate-900"
                    : "bg-[#080C14]/95 border-b border-slate-800/80 shadow-md text-white"
            }`}
        >
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                {/* ================= Logo & Brand Identity ================= */}
                <Link
                    href="/"
                    className="group flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D70B8] rounded-xl p-1 transition-transform"
                >
                    <div className={`relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl p-1.5 transition-transform group-hover:scale-105 ${
                        isHomePage
                            ? "bg-slate-50 ring-1 ring-slate-200/80 shadow-xs"
                            : "bg-white/10 ring-1 ring-white/10 shadow-inner"
                    }`}>
                        <Image
                            src="/images/logo.png"
                            alt="School Brain Systems Logo"
                            width={44}
                            height={44}
                            priority
                            className="h-full w-full object-contain"
                        />
                    </div>
                    <div className="flex flex-col">
                        <span className={`text-base sm:text-lg font-black tracking-tight leading-tight ${
                            isHomePage ? "text-slate-900" : "text-white"
                        }`}>
                            School Brain
                        </span>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#E5A93C] leading-none">
                            Platform OS
                        </span>
                    </div>
                </Link>

                {/* ================= Desktop Navigation ================= */}
                <nav className="hidden items-center gap-1 md:flex" aria-label="Main Navigation">
                    {publicNavigation.map((item) => {
                        const isActive = activePath === item.href || (activePath === '' && item.href === '/');
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={(e) => handleNavClick(e, item.href)}
                                className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${
                                    isHomePage
                                        ? isActive
                                            ? "text-[#1D70B8] font-bold bg-sky-50 shadow-xs ring-1 ring-sky-200/60"
                                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                                        : isActive
                                            ? "text-white font-bold bg-slate-800/80 shadow-xs ring-1 ring-slate-700/60"
                                            : "text-slate-300 hover:text-white hover:bg-slate-800/50"
                                }`}
                            >
                                <span>{item.label}</span>
                                {isActive && (
                                    <span className="absolute bottom-1 left-3.5 right-3.5 h-0.5 bg-[#1D70B8] rounded-full shadow-sm shadow-[#1D70B8]" />
                                )}
                            </Link>
                        );
                    })}

                    <div className={`h-5 w-px mx-2 ${isHomePage ? "bg-slate-200" : "bg-slate-800"}`} aria-hidden="true" />

                    {/* ================= Login Button or Profile Dropdown ================= */}
                    {user ? (
                        <div className="relative" ref={profileDropdownRef}>
                            <button
                                type="button"
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className={`flex items-center gap-2.5 rounded-2xl border px-3 py-1.5 text-left transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1D70B8]/30 shadow-xs ${
                                    isHomePage
                                        ? "border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-800"
                                        : "border-slate-800 bg-[#0F172A]/90 hover:bg-slate-800 hover:border-slate-700 text-white"
                                }`}
                            >
                                <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-xs font-black text-white shadow-sm ring-1 ring-white/20">
                                    {userInitials}
                                    <span className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ${
                                        isHomePage ? "ring-white" : "ring-[#0F172A]"
                                    }`} />
                                </div>
                                <div className="flex flex-col text-left pr-1">
                                    <span className={`text-xs font-bold leading-tight max-w-[120px] truncate ${
                                        isHomePage ? "text-slate-900" : "text-white"
                                    }`}>
                                        {userFullName}
                                    </span>
                                    <span className={`text-[10px] font-semibold leading-tight ${
                                        isHomePage ? "text-[#1D70B8]" : "text-[#38bdf8]"
                                    }`}>
                                        {getRoleLabel(user.role)}
                                    </span>
                                </div>
                                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${
                                    isHomePage ? "text-slate-500" : "text-slate-400"
                                } ${isProfileOpen ? "rotate-180" : ""}`} />
                            </button>

                            {/* Dropdown Menu */}
                            {isProfileOpen && (
                                <div className={`absolute right-0 mt-2 w-64 rounded-3xl border p-2 shadow-2xl backdrop-blur-2xl animate-scale-in z-50 ${
                                    isHomePage
                                        ? "border-slate-200 bg-white/98 text-slate-800 shadow-slate-900/10"
                                        : "border-slate-800 bg-[#0F172A]/98 text-white shadow-2xl"
                                }`}>
                                    {/* User header */}
                                    <div className={`flex items-center gap-3 p-3 border-b rounded-2xl mb-1 ${
                                        isHomePage
                                            ? "bg-gradient-to-r from-slate-50 to-sky-50/50 border-slate-200/80"
                                            : "bg-gradient-to-r from-slate-900 to-blue-950/40 border-slate-800/80"
                                    }`}>
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-sm font-black text-white shadow-sm">
                                            {userInitials}
                                        </div>
                                        <div className="flex flex-col overflow-hidden">
                                            <span className={`text-xs font-bold truncate ${
                                                isHomePage ? "text-slate-900" : "text-white"
                                            }`}>
                                                {userFullName}
                                            </span>
                                            <span className={`text-[11px] truncate ${
                                                isHomePage ? "text-slate-500" : "text-slate-400"
                                            }`}>
                                                {user.email}
                                            </span>
                                            <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-[#E5A93C]">
                                                <Sparkles className="h-2.5 w-2.5" />
                                                {getRoleLabel(user.role)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="space-y-0.5 py-1">
                                        <Link
                                            href={getDashboardHref(user.role)}
                                            onClick={() => setIsProfileOpen(false)}
                                            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                                                isHomePage
                                                    ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                                                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                                            }`}
                                        >
                                            <LayoutDashboard className="h-4 w-4 text-[#1D70B8]" />
                                            <span>Go to Dashboard</span>
                                        </Link>

                                        <Link
                                            href="/change-password"
                                            onClick={() => setIsProfileOpen(false)}
                                            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                                                isHomePage
                                                    ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                                                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                                            }`}
                                        >
                                            <KeyRound className="h-4 w-4 text-slate-400" />
                                            <span>Change Password</span>
                                        </Link>
                                    </div>

                                    {/* Logout */}
                                    <div className={`pt-1 mt-1 border-t ${isHomePage ? "border-slate-200/80" : "border-slate-800/80"}`}>
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-500 hover:bg-rose-500/10 hover:text-rose-600 transition-all cursor-pointer"
                                        >
                                            <LogOut className="h-4 w-4 text-rose-500" />
                                            <span>Sign Out</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="group relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] hover:from-[#0d3359] hover:to-[#175b96] px-5 py-2 text-xs font-bold text-white shadow-md shadow-[#0F3B66]/20 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#1D70B8]"
                        >
                            <span>Login</span>
                        </Link>
                    )}
                </nav>

                {/* ================= Mobile Menu Hamburger Button & Profile ================= */}
                <div className="flex items-center gap-2 md:hidden">
                    {user ? (
                        <Link
                            href={getDashboardHref(user.role)}
                            className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-xs font-black text-white shadow-xs"
                            title={userFullName}
                        >
                            {userInitials}
                        </Link>
                    ) : (
                        <Link
                            href="/login"
                            className="rounded-lg bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs"
                        >
                            Login
                        </Link>
                    )}

                    <button
                        type="button"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className={`inline-flex items-center justify-center p-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1D70B8] transition-colors ${
                            isHomePage
                                ? "text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                                : "text-slate-300 hover:text-white hover:bg-slate-800"
                        }`}
                        aria-expanded={isMenuOpen}
                        aria-label="Toggle navigation menu"
                    >
                        {isMenuOpen ? (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        ) : (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            {/* ================= Mobile Navigation Drawer ================= */}
            {isMenuOpen && (
                <div className={`border-t backdrop-blur-2xl px-4 pt-3 pb-5 shadow-2xl md:hidden animate-in fade-in slide-in-from-top-2 duration-150 ${
                    isHomePage
                        ? "border-slate-200 bg-white/98 text-slate-900 shadow-slate-900/10"
                        : "border-slate-800 bg-[#0F172A]/98 text-white shadow-2xl"
                }`}>
                    {user && (
                        <div className={`flex items-center gap-3 p-3 rounded-2xl border mb-3 ${
                            isHomePage
                                ? "bg-slate-50 border-slate-200"
                                : "bg-slate-900 border-slate-800"
                        }`}>
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-sm font-black text-white shadow-xs">
                                {userInitials}
                            </div>
                            <div className="flex flex-col overflow-hidden">
                                <span className={`text-xs font-bold truncate ${
                                    isHomePage ? "text-slate-900" : "text-white"
                                }`}>
                                    {userFullName}
                                </span>
                                <span className={`text-[11px] truncate ${
                                    isHomePage ? "text-slate-500" : "text-slate-400"
                                }`}>
                                    {user.email}
                                </span>
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col space-y-1">
                        {publicNavigation.map((item) => {
                            const isActive = activePath === item.href || (activePath === '' && item.href === '/');
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={(e) => handleNavClick(e, item.href)}
                                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                                        isHomePage
                                            ? isActive
                                                ? "bg-sky-50 text-[#1D70B8] font-bold"
                                                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                                            : isActive
                                                ? "bg-slate-800 text-white font-bold"
                                                : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                                    }`}
                                >
                                    <span>{item.label}</span>
                                    <svg
                                        className={`w-4 h-4 transition-colors ${
                                            isActive
                                                ? (isHomePage ? "text-[#1D70B8]" : "text-[#38bdf8]")
                                                : (isHomePage ? "text-slate-400" : "text-slate-500")
                                        }`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </Link>
                            );
                        })}

                        <div className={`pt-3 mt-2 border-t space-y-2 ${isHomePage ? "border-slate-200" : "border-slate-800"}`}>
                            {user ? (
                                <>
                                    <Link
                                        href={getDashboardHref(user.role)}
                                        onClick={() => setIsMenuOpen(false)}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] py-2.5 text-center text-xs font-bold text-white shadow-md"
                                    >
                                        <LayoutDashboard className="h-4 w-4" />
                                        <span>Dashboard ({getRoleLabel(user.role)})</span>
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 py-2.5 text-center text-xs font-bold text-rose-500"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        <span>Sign Out</span>
                                    </button>
                                </>
                            ) : (
                                <Link
                                    href="/login"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] py-2.5 text-center text-xs font-bold text-white shadow-md hover:from-[#0d3359] hover:to-[#175b96] transition-all"
                                >
                                    <span>Portal Login</span>
                                    <svg className="w-4 h-4 text-sky-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                    </svg>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
