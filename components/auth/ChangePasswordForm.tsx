"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchApi } from '@/lib/api';
import toast from 'react-hot-toast';
import {
    KeyRound,
    Lock,
    Eye,
    EyeOff,
    Loader2,
    AlertCircle,
    Check,
    X,
    ShieldAlert,
    ArrowRight
} from 'lucide-react';

export const ChangePasswordForm: React.FC = () => {
    const router = useRouter();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Password criteria check
    const hasMinLength = newPassword.length >= 8;
    const hasUpper = /[A-Z]/.test(newPassword);
    const hasLower = /[a-z]/.test(newPassword);
    const hasNumber = /\d/.test(newPassword);
    const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);
    const allCriteriaMet = hasMinLength && hasUpper && hasLower && hasNumber && hasSpecial;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!currentPassword || !newPassword || !confirmPassword) {
            setErrorMessage('All fields are required.');
            return;
        }

        if (!allCriteriaMet) {
            setErrorMessage('New password does not satisfy all security requirements listed below.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setErrorMessage('New password and confirmation do not match.');
            return;
        }

        setIsLoading(true);

        try {
            await fetchApi('/auth/change-password', {
                method: 'POST',
                body: JSON.stringify({ currentPassword, newPassword }),
            });

            // Update user in localStorage if mustChangePassword was true
            const storedUser = localStorage.getItem('user');
            let destination = '/dashboard';
            if (storedUser) {
                try {
                    const parsed = JSON.parse(storedUser);
                    parsed.mustChangePassword = false;
                    localStorage.setItem('user', JSON.stringify(parsed));
                    if (parsed.role === 'STUDENT') {
                        destination = '/student-dashboard';
                    } else if (parsed.role === 'TEACHER') {
                        destination = '/teacher-dashboard';
                    } else if (parsed.role === 'SUPER_ADMIN') {
                        destination = '/superadmin';
                    } else if (parsed.role === 'PARENT') {
                        destination = '/parents';
                    }
                } catch {}
            }

            toast.success('Password updated successfully! Welcome to your dashboard.');
            router.push(destination);
        } catch (err: any) {
            const msg = err.message || 'Failed to update password. Please check your current password.';
            setErrorMessage(msg);
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 p-5 sm:p-7 shadow-[0_20px_50px_-15px_rgba(15,59,102,0.1)] backdrop-blur-xl">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0F3B66] via-[#E5A93C] to-[#1D70B8]" />

                <div className="mb-5 text-center">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200/60 mb-2">
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                        <span>Security Requirement</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                        Update Your Password
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-slate-500">
                        Set a secure personal password to activate and access your account.
                    </p>
                </div>

                {errorMessage && (
                    <div
                        role="alert"
                        aria-live="polite"
                        className="mb-4 flex items-start gap-3 rounded-2xl border border-rose-200/90 bg-rose-50/90 p-3.5 text-xs sm:text-sm text-rose-800 animate-in fade-in duration-200"
                    >
                        <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                        <div className="flex-1 leading-snug">
                            <span className="font-bold block">Password Update Error</span>
                            {errorMessage}
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Current Password */}
                    <div>
                        <label
                            htmlFor="currentPassword"
                            className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700"
                        >
                            Current / Temporary Password
                        </label>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                                <KeyRound className="h-4 w-4" />
                            </div>
                            <input
                                id="currentPassword"
                                type={showCurrent ? 'text' : 'password'}
                                required
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="••••••••••••"
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-10 pr-11 py-2.5 text-xs sm:text-sm text-slate-900 outline-none transition focus:border-[#1D70B8] focus:bg-white focus:ring-4 focus:ring-[#1D70B8]/10"
                                disabled={isLoading}
                            />
                            <button
                                type="button"
                                onClick={() => setShowCurrent(!showCurrent)}
                                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                                tabIndex={-1}
                            >
                                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                    </div>

                    {/* New Password */}
                    <div>
                        <label
                            htmlFor="newPassword"
                            className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700"
                        >
                            New Password
                        </label>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                                <Lock className="h-4 w-4" />
                            </div>
                            <input
                                id="newPassword"
                                type={showNew ? 'text' : 'password'}
                                required
                                minLength={8}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="e.g. Fen123456#"
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-10 pr-11 py-2.5 text-xs sm:text-sm text-slate-900 outline-none transition focus:border-[#1D70B8] focus:bg-white focus:ring-4 focus:ring-[#1D70B8]/10"
                                disabled={isLoading}
                            />
                            <button
                                type="button"
                                onClick={() => setShowNew(!showNew)}
                                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                                tabIndex={-1}
                            >
                                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>

                        {/* Password Requirements Checklist */}
                        {newPassword.length > 0 && (
                            <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1 text-[11px]">
                                <span className="font-bold text-slate-600 block mb-1">Password Requirements:</span>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-slate-600">
                                    <div className={`flex items-center gap-1.5 ${hasMinLength ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                                        {hasMinLength ? <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> : <X className="h-3.5 w-3.5 text-slate-400 shrink-0" />}
                                        <span>8+ characters</span>
                                    </div>
                                    <div className={`flex items-center gap-1.5 ${hasUpper ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                                        {hasUpper ? <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> : <X className="h-3.5 w-3.5 text-slate-400 shrink-0" />}
                                        <span>Uppercase letter (A-Z)</span>
                                    </div>
                                    <div className={`flex items-center gap-1.5 ${hasLower ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                                        {hasLower ? <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> : <X className="h-3.5 w-3.5 text-slate-400 shrink-0" />}
                                        <span>Lowercase letter (a-z)</span>
                                    </div>
                                    <div className={`flex items-center gap-1.5 ${hasNumber ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                                        {hasNumber ? <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> : <X className="h-3.5 w-3.5 text-slate-400 shrink-0" />}
                                        <span>Number (0-9)</span>
                                    </div>
                                    <div className={`flex items-center gap-1.5 sm:col-span-2 ${hasSpecial ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                                        {hasSpecial ? <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> : <X className="h-3.5 w-3.5 text-slate-400 shrink-0" />}
                                        <span>Special character (#, @, $, !, %, *, ?, &, etc.)</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Confirm New Password */}
                    <div>
                        <label
                            htmlFor="confirmPassword"
                            className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700"
                        >
                            Confirm New Password
                        </label>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                                <Lock className="h-4 w-4" />
                            </div>
                            <input
                                id="confirmPassword"
                                type={showNew ? 'text' : 'password'}
                                required
                                minLength={8}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="••••••••••••"
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 outline-none transition focus:border-[#1D70B8] focus:bg-white focus:ring-4 focus:ring-[#1D70B8]/10"
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] hover:from-[#0d3359] hover:to-[#175b96] py-3 px-6 text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#0F3B66]/20 transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-70 cursor-pointer"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin text-white" />
                                <span>Updating Password...</span>
                            </>
                        ) : (
                            <>
                                <span>Save Password &amp; Proceed</span>
                                <ArrowRight className="h-4 w-4" />
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChangePasswordForm;
