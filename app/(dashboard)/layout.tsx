import React from 'react';
import Header from "@/components/layout/Header";
import DashboardShell from "@/components/layout/DashboardShell";
import { RoleGuard } from "@/components/auth/RoleGuard";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard>
    <div className="relative min-h-screen bg-[#080C14] text-slate-100 flex flex-col antialiased selection:bg-[#1D70B8] selection:text-white overflow-x-hidden">
      {/* Decorative Dark Dashboard Ambient Background Accents */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(29,112,184,0.12),rgba(8,12,20,0))]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-0 right-0 h-[500px] w-[500px] -translate-y-1/4 translate-x-1/4 rounded-full bg-gradient-to-br from-blue-600/10 via-sky-500/5 to-transparent blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed bottom-0 left-1/4 h-[550px] w-[550px] translate-y-1/3 rounded-full bg-gradient-to-tr from-[#E5A93C]/8 via-indigo-600/5 to-transparent blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20"
        aria-hidden="true"
      />

      {/* Global Application Header */}
      <Header />

      {/* Main Content Viewport with Header Offset and Dashboard Sidebar Shell */}
      <div className="relative z-10 flex-1 w-full pt-16">
        <DashboardShell>
          {children}
        </DashboardShell>
      </div>
    </div>
    </RoleGuard>
  );
}
