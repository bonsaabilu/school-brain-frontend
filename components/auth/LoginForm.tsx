"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { fetchApi } from '@/lib/api';
import toast from 'react-hot-toast';
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    Loader2,
    AlertCircle,
    ArrowRight,
    UserPlus
} from 'lucide-react';

interface LoginFormProps {
    onSuccessRedirect?: string;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSuccessRedirect }) => {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!email.trim() || !password.trim()) {
            setErrorMessage('Please enter both your email and password.');
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetchApi('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email: email.trim(), password }),
            });

            if (!response || !response.accessToken) {
                throw new Error('Invalid authentication response from server.');
            }

            // Store authentication state in localStorage and cookie
            localStorage.setItem('token', response.accessToken);
            localStorage.setItem('accessToken', response.accessToken);
            localStorage.setItem('user', JSON.stringify(response.user));

            // Set cookie for Next.js SSR / middleware compatibility
            const maxAge = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24; // 30 days or 1 day
            document.cookie = `accessToken=${response.accessToken}; path=/; max-age=${maxAge}; SameSite=Lax`;

            const userName = response.user?.firstName
                ? `${response.user.firstName} ${response.user.lastName || ''}`.trim()
                : 'User';

            if (response.user?.mustChangePassword) {
                toast.success(`Welcome ${userName}! Please update your temporary password to continue.`, {
                    duration: 5000,
                });
                router.push('/change-password');
            } else {
                toast.success(`Welcome back, ${userName}!`, {
                    icon: '🎓',
                    duration: 4000,
                });

                if (onSuccessRedirect) {
                    window.location.href = onSuccessRedirect;
                } else {
                    const role = (response.user?.role || '').toUpperCase();
                    if (role === 'STUDENT') {
                        window.location.href = '/student-dashboard';
                    } else if (role === 'TEACHER') {
                        window.location.href = '/teacher-dashboard';
                    } else if (role === 'SUPER_ADMIN') {
                        window.location.href = '/superadmin';
                    } else if (role === 'PARENT') {
                        window.location.href = '/parents';
                    } else {
                        window.location.href = '/dashboard';
                    }
                }
            }
        } catch (err: any) {
            const msg = err.message || 'Unable to sign in. Please verify your credentials.';
            setErrorMessage(msg);
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full">
            {/* Card Shell */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 p-6 sm:p-8 shadow-[0_20px_50px_-15px_rgba(15,59,102,0.1)] backdrop-blur-xl transition-all duration-300">
                {/* Decorative Top Accent */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0F3B66] via-[#1D70B8] to-[#00A8E8]" />

                {/* Card Header */}
                <div className="mb-7 text-center">
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                        Sign In to SchoolBrain
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-500">
                        Enter your institutional credentials to access your dashboard
                    </p>
                </div>

                {/* Error Banner */}
                {errorMessage && (
                    <div
                        role="alert"
                        aria-live="polite"
                        className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200/90 bg-rose-50/90 p-4 text-sm text-rose-800 animate-in fade-in slide-in-from-top-1 duration-200"
                    >
                        <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
                        <div className="flex-1 text-xs sm:text-sm leading-snug">
                            <span className="font-bold block">Authentication Notice</span>
                            {errorMessage}
                        </div>
                        <button
                            type="button"
                            onClick={() => setErrorMessage(null)}
                            className="text-rose-500 hover:text-rose-800 transition-colors p-0.5"
                            aria-label="Dismiss error"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                    {/* Email Input */}
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-700"
                        >
                            <span>Institutional Email</span>
                            <span className="text-[11px] font-normal text-slate-400 lowercase">e.g. name@school.edu</span>
                        </label>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                                <Mail className="h-4 w-4" />
                            </div>
                            <input
                                id="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    if (errorMessage) setErrorMessage(null);
                                }}
                                placeholder="name@school.edu"
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-[#1D70B8] focus:bg-white focus:ring-4 focus:ring-[#1D70B8]/10"
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    {/* Password Input */}
                    <div>
                        <div className="mb-1.5 flex items-center justify-between">
                            <label
                                htmlFor="password"
                                className="text-xs font-bold uppercase tracking-wider text-slate-700"
                            >
                                Password
                            </label>
                            <Link
                                href="/forgot-password"
                                onClick={(e) => {
                                    e.preventDefault();
                                    toast('Please contact your School Administrator to reset your credentials.', {
                                        icon: 'ℹ️',
                                        style: {
                                            borderRadius: '12px',
                                            background: '#0F2942',
                                            color: '#fff',
                                        },
                                    });
                                }}
                                className="text-xs font-semibold text-[#1D70B8] hover:text-[#0F3B66] hover:underline transition-colors"
                            >
                                Forgot password?
                            </Link>
                        </div>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                                <Lock className="h-4 w-4" />
                            </div>
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    if (errorMessage) setErrorMessage(null);
                                }}
                                placeholder="••••••••••••"
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-10 pr-11 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-[#1D70B8] focus:bg-white focus:ring-4 focus:ring-[#1D70B8]/10"
                                disabled={isLoading}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                tabIndex={-1}
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4 text-slate-500" />
                                ) : (
                                    <Eye className="h-4 w-4 text-slate-400" />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Remember Me Checkbox */}
                    <div className="flex items-center justify-between pt-1">
                        <label className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-600 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 text-[#0F3B66] focus:ring-[#1D70B8] transition-all"
                            />
                            <span>Keep me signed in for 30 days</span>
                        </label>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="group relative flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] via-[#16395B] to-[#1D70B8] hover:from-[#0d3359] hover:via-[#143350] hover:to-[#175b96] py-3.5 px-6 text-sm font-bold text-white shadow-lg shadow-[#0F3B66]/20 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-70 cursor-pointer"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin text-white" />
                                <span>Authenticating credentials...</span>
                            </>
                        ) : (
                            <>
                                <span>Sign In to Dashboard</span>
                                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                            </>
                        )}
                    </button>
                </form>

                {/* Register Yourself / Don't have an account */}
                <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
                    <span>Don&apos;t have an account? </span>
                    <Link
                        href="/register"
                        className="inline-flex items-center gap-1 font-bold text-[#1D70B8] hover:text-[#0F3B66] hover:underline transition-colors"
                    >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Register yourself</span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default LoginForm;
