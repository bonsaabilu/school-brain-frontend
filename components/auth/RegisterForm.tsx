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
    User,
    Phone,
    HeartHandshake,
    Loader2,
    AlertCircle,
    ArrowRight,
    Sparkles,
    GraduationCap,
    School,
    LogIn,
    ShieldAlert
} from 'lucide-react';

export const RegisterForm: React.FC = () => {
    const router = useRouter();
    const [role, setRole] = useState<'STUDENT' | 'TEACHER'>('STUDENT');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // Parent / Guardian Info (for Student)
    const [hasParentInfo, setHasParentInfo] = useState(false);
    const [parentFirstName, setParentFirstName] = useState('');
    const [parentLastName, setParentLastName] = useState('');
    const [parentEmail, setParentEmail] = useState('');
    const [parentPhone, setParentPhone] = useState('');
    const [parentRelationship, setParentRelationship] = useState('Mother');

    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!firstName.trim() || !lastName.trim() || !email.trim()) {
            setErrorMessage('Please fill in your first name, last name, and email address.');
            return;
        }

        if (password.trim() && password.length < 8) {
            setErrorMessage('Password must be at least 8 characters long.');
            return;
        }

        if (role === 'STUDENT' && hasParentInfo && (!parentFirstName || !parentLastName || !parentEmail)) {
            setErrorMessage('Please complete all parent information fields or uncheck parent section.');
            return;
        }

        setIsLoading(true);

        try {
            const payload: any = {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim(),
                role: role,
                phone: phone.trim() || undefined,
                ...(password.trim() ? { password: password.trim() } : {}),
            };

            if (role === 'STUDENT' && hasParentInfo && parentEmail.trim()) {
                payload.parent = {
                    firstName: parentFirstName.trim(),
                    lastName: parentLastName.trim(),
                    email: parentEmail.trim(),
                    phone: parentPhone.trim() || undefined,
                    relationship: parentRelationship,
                };
            }

            const response = await fetchApi('/auth/register', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            toast.success(
                response.message || 'Registration submitted! Awaiting administrator approval.',
                { duration: 6000 }
            );

            router.push('/login');
        } catch (err: any) {
            const msg = err.message || 'Registration failed. Please try again.';
            setErrorMessage(msg);
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 p-6 sm:p-8 shadow-[0_20px_50px_-15px_rgba(15,59,102,0.1)] backdrop-blur-xl transition-all duration-300">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0F3B66] via-[#1D70B8] to-[#00A8E8]" />

                {/* Header */}
                <div className="mb-6 text-center">
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                        Create Your Account
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-slate-500">
                        Select your institutional role to register for SchoolBrain
                    </p>
                </div>

                {/* Role Switcher Tabs */}
                <div className="mb-6 rounded-2xl bg-slate-100/80 p-1.5">
                    <div className="grid grid-cols-2 gap-1.5">
                        <button
                            type="button"
                            onClick={() => {
                                setRole('STUDENT');
                                setErrorMessage(null);
                            }}
                            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-bold transition-all cursor-pointer ${
                                role === 'STUDENT'
                                    ? 'bg-white text-[#0F3B66] shadow-sm ring-1 ring-slate-200'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                            }`}
                        >
                            <GraduationCap className="h-4 w-4 text-[#1D70B8]" />
                            <span>Register as Student</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setRole('TEACHER');
                                setErrorMessage(null);
                            }}
                            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-bold transition-all cursor-pointer ${
                                role === 'TEACHER'
                                    ? 'bg-white text-[#0F3B66] shadow-sm ring-1 ring-slate-200'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                            }`}
                        >
                            <School className="h-4 w-4 text-emerald-600" />
                            <span>Register as Faculty</span>
                        </button>
                    </div>
                </div>

                {/* Approval Notice Badge */}
                <div className="mb-5 flex items-start gap-2.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 p-3 text-xs text-amber-900">
                    <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                        <strong>Approval Notice:</strong> New {role === 'STUDENT' ? 'student' : 'faculty'} registrations require verification &amp; activation by an Admin or Super Admin before you can sign in.
                    </span>
                </div>

                {/* Error Banner */}
                {errorMessage && (
                    <div
                        role="alert"
                        aria-live="polite"
                        className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200/90 bg-rose-50/90 p-4 text-sm text-rose-800 animate-in fade-in duration-200"
                    >
                        <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
                        <div className="flex-1 text-xs sm:text-sm leading-snug">
                            <span className="font-bold block">Registration Notice</span>
                            {errorMessage}
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Names Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">First Name *</label>
                            <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                    <User className="h-3.5 w-3.5" />
                                </div>
                                <input
                                    type="text"
                                    required
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    placeholder="First name"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 py-2.5 text-xs text-slate-900 outline-none transition focus:border-[#1D70B8] focus:bg-white focus:ring-2 focus:ring-[#1D70B8]/10"
                                    disabled={isLoading}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">Last Name *</label>
                            <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                    <User className="h-3.5 w-3.5" />
                                </div>
                                <input
                                    type="text"
                                    required
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    placeholder="Last name"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 py-2.5 text-xs text-slate-900 outline-none transition focus:border-[#1D70B8] focus:bg-white focus:ring-2 focus:ring-[#1D70B8]/10"
                                    disabled={isLoading}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Email & Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">Institutional Email *</label>
                            <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                    <Mail className="h-3.5 w-3.5" />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder={role === 'STUDENT' ? 'student@school.edu' : 'faculty@school.edu'}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 py-2.5 text-xs text-slate-900 outline-none transition focus:border-[#1D70B8] focus:bg-white focus:ring-2 focus:ring-[#1D70B8]/10"
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">Phone Number (Optional)</label>
                            <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                    <Phone className="h-3.5 w-3.5" />
                                </div>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+1 (555) 000-0000"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 py-2.5 text-xs text-slate-900 outline-none transition focus:border-[#1D70B8] focus:bg-white focus:ring-2 focus:ring-[#1D70B8]/10"
                                    disabled={isLoading}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">Password (min 8 chars)</label>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                <Lock className="h-3.5 w-3.5" />
                            </div>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                minLength={8}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••••••"
                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-9 py-2.5 text-xs text-slate-900 outline-none transition focus:border-[#1D70B8] focus:bg-white focus:ring-2 focus:ring-[#1D70B8]/10"
                                disabled={isLoading}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                                tabIndex={-1}
                            >
                                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            </button>
                        </div>
                    </div>

                    {/* Optional Parent Section for Students */}
                    {role === 'STUDENT' && (
                        <div className="pt-3 border-t border-slate-100">
                            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer select-none mb-3">
                                <input
                                    type="checkbox"
                                    checked={hasParentInfo}
                                    onChange={(e) => setHasParentInfo(e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 text-[#0F3B66] focus:ring-[#1D70B8]"
                                />
                                <span>Add Parent / Guardian Information (Optional)</span>
                            </label>

                            {hasParentInfo && (
                                <div className="space-y-3 bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200/80 animate-in fade-in duration-150">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="mb-1 block text-[11px] font-semibold text-slate-700">Parent First Name *</label>
                                            <input
                                                type="text"
                                                required={hasParentInfo}
                                                value={parentFirstName}
                                                onChange={(e) => setParentFirstName(e.target.value)}
                                                placeholder="Parent first name"
                                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-[#1D70B8]"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-[11px] font-semibold text-slate-700">Parent Last Name *</label>
                                            <input
                                                type="text"
                                                required={hasParentInfo}
                                                value={parentLastName}
                                                onChange={(e) => setParentLastName(e.target.value)}
                                                placeholder="Parent last name"
                                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-[#1D70B8]"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="mb-1 block text-[11px] font-semibold text-slate-700">Parent Email *</label>
                                            <input
                                                type="email"
                                                required={hasParentInfo}
                                                value={parentEmail}
                                                onChange={(e) => setParentEmail(e.target.value)}
                                                placeholder="parent@email.com"
                                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-[#1D70B8]"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-[11px] font-semibold text-slate-700">Relationship *</label>
                                            <select
                                                value={parentRelationship}
                                                onChange={(e) => setParentRelationship(e.target.value)}
                                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-[#1D70B8]"
                                            >
                                                <option value="Mother">Mother</option>
                                                <option value="Father">Father</option>
                                                <option value="Guardian">Guardian</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] via-[#16395B] to-[#1D70B8] hover:from-[#0d3359] hover:via-[#143350] hover:to-[#175b96] py-3.5 px-6 text-sm font-bold text-white shadow-lg shadow-[#0F3B66]/20 transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-70 cursor-pointer"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin text-white" />
                                <span>Submitting registration...</span>
                            </>
                        ) : (
                            <>
                                <span>Submit Registration Request</span>
                                <ArrowRight className="h-4 w-4" />
                            </>
                        )}
                    </button>
                </form>

                {/* Back to Login */}
                <div className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-600">
                    <span>Already registered? </span>
                    <Link
                        href="/login"
                        className="inline-flex items-center gap-1 font-bold text-[#1D70B8] hover:text-[#0F3B66] hover:underline"
                    >
                        <LogIn className="h-3 w-3" />
                        <span>Sign In here</span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default RegisterForm;
