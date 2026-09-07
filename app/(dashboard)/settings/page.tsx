"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import {
    Settings,
    Shield,
    Bell,
    KeyRound,
    Sparkles,
    Check,
    RefreshCw,
    Database,
    Lock
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
    const [academicYear, setAcademicYear] = useState('2025-2026');
    const [allowSelfRegistration, setAllowSelfRegistration] = useState(true);
    const [requireApproval, setRequireApproval] = useState(true);
    const [aiAssistanceEnabled, setAiAssistanceEnabled] = useState(true);
    const [saving, setSaving] = useState(false);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setTimeout(() => {
            setSaving(false);
            toast.success('System configuration updated successfully.');
        }, 600);
    };

    return (
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20">
            {/* Header Banner */}
            <div className="rounded-3xl border border-slate-800/80 bg-[#0F172A]/90 p-5 sm:p-6 shadow-xl backdrop-blur-xl">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md ring-1 ring-white/10">
                        <Settings className="h-5 w-5" />
                    </div>
                    <div>
                        <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                            System Settings &amp; Policies
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-400">
                            Configure academic cycles, enrollment security, and AI prediction parameters.
                        </p>
                    </div>
                </div>
            </div>

            {/* Settings Form */}
            <form onSubmit={handleSave} className="space-y-5">
                {/* Academic Configuration Card */}
                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-6 shadow-xl backdrop-blur-xl space-y-4">
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-[#38bdf8]" />
                        <span>Academic Term &amp; AI Intelligence</span>
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-300">
                                Active Academic Cycle
                            </label>
                            <select
                                value={academicYear}
                                onChange={(e) => setAcademicYear(e.target.value)}
                                className="w-full rounded-2xl border border-slate-800 bg-[#080C14] px-3.5 py-2.5 text-xs text-white focus:border-[#1D70B8] focus:outline-none focus:ring-1 focus:ring-[#1D70B8] transition-all cursor-pointer"
                            >
                                <option value="2025-2026">Academic Year 2025 - 2026 (Active)</option>
                                <option value="2026-2027">Academic Year 2026 - 2027 (Draft)</option>
                            </select>
                        </div>

                        <div className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-800 bg-[#080C14]">
                            <div>
                                <span className="text-xs font-bold text-white block">AI Student Risk Assessment</span>
                                <span className="text-[10px] text-slate-400">Automated dropout risk &amp; support detection</span>
                            </div>
                            <input
                                type="checkbox"
                                checked={aiAssistanceEnabled}
                                onChange={(e) => setAiAssistanceEnabled(e.target.checked)}
                                className="h-4 w-4 rounded border-slate-700 text-[#1D70B8] focus:ring-[#1D70B8]/30 cursor-pointer"
                            />
                        </div>
                    </div>
                </div>

                {/* Security & Access Governance */}
                <div className="rounded-3xl border border-slate-800/80 bg-[#0B0F17]/90 p-6 shadow-xl backdrop-blur-xl space-y-4">
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                        <Shield className="h-4 w-4 text-emerald-400" />
                        <span>Authentication &amp; Registration Security</span>
                    </h2>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-800 bg-[#080C14]">
                            <div>
                                <span className="text-xs font-bold text-white block">Public Registration Portal</span>
                                <span className="text-[10px] text-slate-400">Allow new students and faculty to submit registration</span>
                            </div>
                            <input
                                type="checkbox"
                                checked={allowSelfRegistration}
                                onChange={(e) => setAllowSelfRegistration(e.target.checked)}
                                className="h-4 w-4 rounded border-slate-700 text-[#1D70B8] focus:ring-[#1D70B8]/30 cursor-pointer"
                            />
                        </div>

                        <div className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-800 bg-[#080C14]">
                            <div>
                                <span className="text-xs font-bold text-white block">Administrator Approval Gate</span>
                                <span className="text-[10px] text-slate-400">Require Super Admin approval before new accounts can sign in</span>
                            </div>
                            <input
                                type="checkbox"
                                checked={requireApproval}
                                onChange={(e) => setRequireApproval(e.target.checked)}
                                className="h-4 w-4 rounded border-slate-700 text-[#1D70B8] focus:ring-[#1D70B8]/30 cursor-pointer"
                            />
                        </div>
                    </div>
                </div>

                {/* Submit Bar */}
                <div className="flex items-center justify-between pt-2">
                    <Link
                        href="/change-password"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-400 hover:text-sky-300 hover:underline"
                    >
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>Change Account Password &rarr;</span>
                    </Link>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#0F3B66]/30 hover:from-[#0d3359] hover:to-[#175b96] transition-all cursor-pointer disabled:opacity-50"
                    >
                        {saving ? (
                            <>
                                <RefreshCw className="h-4 w-4 animate-spin" />
                                <span>Saving Policies...</span>
                            </>
                        ) : (
                            <>
                                <Check className="h-4 w-4" />
                                <span>Save System Configuration</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
