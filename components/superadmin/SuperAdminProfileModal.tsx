"use client";

import React from 'react';
import {
    X,
    User,
    Mail,
    Shield,
    Calendar,
    CheckCircle2,
    Lock,
    KeyRound,
    Sparkles,
    ExternalLink
} from 'lucide-react';
import Link from 'next/link';

interface SuperAdminProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    adminName: string;
    adminEmail: string;
}

export const SuperAdminProfileModal: React.FC<SuperAdminProfileModalProps> = ({
    isOpen,
    onClose,
    adminName,
    adminEmail,
}) => {
    if (!isOpen) return null;

    const initials = adminName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'SA';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in text-slate-100">
            <div className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-[#0B0F17] p-6 shadow-2xl space-y-5 animate-scale-in">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-sm ring-1 ring-white/10">
                            <Shield className="h-4 w-4" />
                        </span>
                        <div>
                            <h3 className="text-base font-black text-white">Administrator Profile</h3>
                            <p className="text-xs text-slate-400">System credentials &amp; governance role</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Profile Card Summary */}
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2942] to-[#1D70B8] text-white font-black text-lg shadow-md ring-2 ring-white/10">
                        {initials}
                    </div>
                    <div className="flex flex-col overflow-hidden">
                        <div className="flex items-center gap-1.5">
                            <h4 className="font-black text-white text-sm truncate">{adminName}</h4>
                            <Sparkles className="h-3.5 w-3.5 text-[#E5A93C] shrink-0" />
                        </div>
                        <span className="text-xs text-slate-400 truncate">{adminEmail}</span>
                        <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 rounded-full px-2 py-0.5 w-max">
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            Active Root Account
                        </span>
                    </div>
                </div>

                {/* Details List */}
                <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-[#080C14] border border-slate-800/80">
                        <span className="text-slate-400 font-medium">Assigned Authority</span>
                        <span className="font-bold text-[#38bdf8] uppercase tracking-wide">SUPER_ADMIN</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-[#080C14] border border-slate-800/80">
                        <span className="text-slate-400 font-medium">Platform Access</span>
                        <span className="font-bold text-slate-200">Unrestricted Master Access</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-[#080C14] border border-slate-800/80">
                        <span className="text-slate-400 font-medium">Two-Factor Authentication</span>
                        <span className="font-bold text-emerald-400">Enforced &amp; Active</span>
                    </div>
                </div>

                {/* Quick Links */}
                <div className="pt-3 border-t border-slate-800/80 flex flex-col gap-2">
                    <Link
                        href="/change-password"
                        onClick={onClose}
                        className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#080C14] p-3 text-xs font-bold text-slate-200 hover:bg-slate-800 hover:border-slate-700 transition-all"
                    >
                        <div className="flex items-center gap-2">
                            <KeyRound className="h-4 w-4 text-[#38bdf8]" />
                            <span>Change Security Password</span>
                        </div>
                        <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                    </Link>
                </div>

                {/* Footer Action */}
                <div className="pt-2 flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-all cursor-pointer"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SuperAdminProfileModal;
