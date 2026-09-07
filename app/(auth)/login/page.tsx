import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { LoginForm } from '@/components/auth/LoginForm';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Portal Sign In | SchoolBrain Systems',
  description: 'Access your SchoolBrain institutional dashboard for administrators, teachers, students, and parents.',
};

export default function LoginPage() {
  return (
    <div className="relative min-h-screen w-full bg-slate-50 overflow-x-hidden flex flex-col justify-between">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed top-0 left-1/4 -translate-y-1/2 w-96 h-96 rounded-full bg-[#1D70B8]/15 blur-3xl" />
      <div className="pointer-events-none fixed bottom-0 right-1/4 translate-y-1/2 w-96 h-96 rounded-full bg-[#00A8E8]/10 blur-3xl" />

      {/* Top Navigation Bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D70B8] rounded-xl p-1"
        >
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1.5 shadow-md ring-1 ring-slate-200/80 transition-transform group-hover:scale-105">
            <Image
              src="/images/logo.png"
              alt="School Brain Logo"
              width={36}
              height={36}
              priority
              className="h-full w-full object-contain"
            />
          </div>

        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-2xs hover:border-slate-300 hover:bg-slate-50 hover:text-[#0F3B66] transition-all"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Centered Main Form Container */}
      <main className="relative z-10 mx-auto flex flex-1 w-full max-w-7xl items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex w-full max-w-[480px] flex-col justify-center my-auto">
          <LoginForm />

          {/* Bottom Helper Links */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 px-2 text-center">
            <span>Need administrative assistance?</span>
            <a
              href="mailto:contact@schoolbrain.com"
              className="font-semibold text-[#1D70B8] hover:text-[#0F3B66] hover:underline"
            >
              Contact Support Helpdesk
            </a>
          </div>
        </div>
      </main>

      {/* Bottom Subtle Footer */}
      <footer className="relative z-10 mx-auto w-full max-w-7xl px-4 py-6 text-center text-xs text-slate-400 sm:px-6 lg:px-8">
        <p>&copy; {new Date().getFullYear()} School Brain Systems Inc. All rights reserved.</p>
      </footer>
    </div>
  );
}
