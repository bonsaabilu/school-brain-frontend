"use client";

import React from 'react';
import {
    User,
    Mail,
    Phone,
    School,
    BookOpen,
    ShieldCheck,
    Calendar,
    Layers,
} from 'lucide-react';
import { AssignedClassSubject, HomeroomClass } from './TeacherClassesGrid';

interface TeacherProfileDossierProps {
    teacherData: any;
    classSubjects: AssignedClassSubject[];
    homeroomClasses: HomeroomClass[];
}

export const TeacherProfileDossier: React.FC<TeacherProfileDossierProps> = ({
    teacherData,
    classSubjects = [],
    homeroomClasses = [],
}) => {
    const fullName = `${teacherData?.firstName || ''} ${teacherData?.lastName || ''}`.trim() || 'Faculty Instructor';
    const email = teacherData?.user?.email || 'teacher@schoolbrain.edu';
    const phone = teacherData?.phone || 'Not specified';
    const userRole = teacherData?.user?.role || 'TEACHER';
    const isActive = teacherData?.user?.isActive !== false;

    return (
        <div className="space-y-6">
            {/* Identity Card */}
            <div className="rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 p-6 shadow-xl backdrop-blur-xl">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-800/80">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-sky-400">
                        <User className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-white">
                            Faculty Identity Dossier
                        </h3>
                        <p className="text-[11px] text-slate-400">
                            Official institutional appointment and employment records
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-5 text-xs">
                    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                            Full Name
                        </span>
                        <p className="font-bold text-white text-sm">
                            {fullName}
                        </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                            Institutional Email
                        </span>
                        <p className="font-mono font-bold text-sky-400 text-sm truncate">
                            {email}
                        </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                            Contact Telephone
                        </span>
                        <p className="font-mono font-bold text-slate-200 text-sm">
                            {phone}
                        </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                            Designated Role
                        </span>
                        <p className="font-bold text-white text-sm capitalize">
                            {userRole.toLowerCase()}
                        </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                            Account Authorization
                        </span>
                        <p className="font-bold text-emerald-400 text-sm flex items-center gap-1">
                            <ShieldCheck className="h-4 w-4" />
                            <span>{isActive ? 'Authorized & Active' : 'Pending Authorization'}</span>
                        </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                            Faculty Department
                        </span>
                        <p className="font-bold text-white text-sm">
                            Instructional Faculty
                        </p>
                    </div>
                </div>
            </div>

            {/* Teaching Assignments Overview */}
            <div className="rounded-2xl border border-slate-800/80 bg-[#0B0F17]/95 p-6 shadow-xl backdrop-blur-xl space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-800/80">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
                        <School className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-white">
                            Assigned Courses &amp; Classes Summary
                        </h3>
                        <p className="text-[11px] text-slate-400">
                            Roster of curriculum sections currently allocated to your profile
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {classSubjects.length === 0 ? (
                        <div className="col-span-2 py-8 text-center text-xs text-slate-500">
                            No course assignments recorded.
                        </div>
                    ) : (
                        classSubjects.map((cs) => (
                            <div
                                key={cs.id}
                                className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between"
                            >
                                <div className="space-y-0.5">
                                    <h4 className="text-xs font-bold text-white">
                                        {cs.subject?.name}
                                    </h4>
                                    <p className="text-[11px] text-slate-400">
                                        {cs.class?.name} &bull; {cs.class?.academicYear || '2026-2027'}
                                    </p>
                                </div>
                                <span className="font-mono text-xs font-bold text-sky-400 bg-sky-950/60 px-2 py-0.5 rounded border border-sky-800/40">
                                    {cs.subject?.code}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default TeacherProfileDossier;
