import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChangePasswordForm } from '@/components/auth/ChangePasswordForm';
import { ArrowLeft, Shield } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Update Password | SchoolBrain Systems',
    description: 'Change your initial temporary password to activate your SchoolBrain account.',
};

export default function ChangePasswordPage() {
    return (
        <div className="relative min-h-screen w-full bg-slate-50 overflow-x-hidden">
            <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
                <Link href="/" className="inline-flex items-center gap-3">
                    <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1.5 shadow-md ring-1 ring-slate-200/80">
                        <Image
                            src="/images/logo.png"
                            alt="School Brain Logo"
                            width={36}
                            height={36}
                            priority
                            className="h-full w-full object-contain"
                        />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-lg font-black tracking-tight text-[#0F3B66]">School Brain</span>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#E5A93C]">Account Security</span>
                    </div>
                </Link>

                <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition-all"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to Login</span>
                </Link>
            </header>

            <main className="relative z-10 mx-auto max-w-lg px-4 pt-2 pb-10 sm:px-6">
                <ChangePasswordForm />
            </main>
        </div>
    );
}
