"use client";

import React, { useState } from 'react';
import {
    X,
    UserPlus,
    Shield,
    GraduationCap,
    School,
    Users,
    KeyRound,
    Mail,
    User,
    Phone,
    Check,
    Loader2,
    Send,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';

interface AddUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUserCreated: () => void;
}

export const AddUserModal: React.FC<AddUserModalProps> = ({
    isOpen,
    onClose,
    onUserCreated,
}) => {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [role, setRole] = useState<'STUDENT' | 'TEACHER' | 'ADMIN' | 'SUPER_ADMIN' | 'PARENT'>('STUDENT');
    const [password, setPassword] = useState('Password123!');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!firstName.trim() || !lastName.trim() || !email.trim()) {
            toast.error('First name, last name, and email are required.');
            return;
        }

        try {
            setIsSubmitting(true);
            const payload: any = {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim().toLowerCase(),
                phone: phone.trim() || undefined,
                role: role,
            };

            // Only pass manual password for non-student roles
            if (role !== 'STUDENT' && password.trim()) {
                payload.password = password.trim();
            }

            await fetchApi('/users', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            if (role === 'STUDENT') {
                toast.success(`Student account created! A temporary password was emailed to ${email}.`);
            } else {
                toast.success(`Account for ${firstName} ${lastName} created and activated!`);
            }

            // Reset fields
            setFirstName('');
            setLastName('');
            setEmail('');
            setPhone('');
            setPassword('Password123!');
            onUserCreated();
            onClose();
        } catch (error: any) {
            toast.error(error.message || 'Failed to create user');
        } finally {
            setIsSubmitting(false);
        }
    };

    const rolesList = [
        { id: 'STUDENT', label: 'Student', icon: GraduationCap, desc: 'Enrolled learner' },
        { id: 'TEACHER', label: 'Teacher', icon: School, desc: 'Faculty instructor' },
        { id: 'ADMIN', label: 'Admin', icon: Shield, desc: 'School operations staff' },
        { id: 'SUPER_ADMIN', label: 'Super Admin', icon: Shield, desc: 'Root system access' },
        { id: 'PARENT', label: 'Parent', icon: Users, desc: 'Guardian portal' },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5 animate-scale-in">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3B66] to-[#1D70B8] text-white shadow-md">
                            <UserPlus className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-slate-900">Provision User Account</h3>
                            <p className="text-xs text-slate-500">Create and instantly activate an account.</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all cursor-pointer"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Role Selection */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                            Select User Role
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {rolesList.map((r) => {
                                const Icon = r.icon;
                                const isSelected = role === r.id;
                                return (
                                    <button
                                        key={r.id}
                                        type="button"
                                        onClick={() => setRole(r.id as any)}
                                        className={`flex flex-col items-start p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                                            isSelected
                                                ? 'border-[#1D70B8] bg-[#1D70B8]/10 text-[#0F3B66] ring-2 ring-[#1D70B8]/20'
                                                : 'border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between w-full mb-1">
                                            <Icon className={`h-4 w-4 ${isSelected ? 'text-[#1D70B8]' : 'text-slate-400'}`} />
                                            {isSelected && <Check className="h-3.5 w-3.5 text-[#1D70B8]" />}
                                        </div>
                                        <span className="text-xs font-bold">{r.label}</span>
                                        <span className="text-[10px] text-slate-400 truncate w-full">{r.desc}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* First & Last Name */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">First Name *</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    required
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    placeholder="e.g. John"
                                    className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-[#1D70B8] focus:outline-none focus:ring-2 focus:ring-[#1D70B8]/20"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Last Name *</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    required
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    placeholder="e.g. Doe"
                                    className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-[#1D70B8] focus:outline-none focus:ring-2 focus:ring-[#1D70B8]/20"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Email & Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="user@schoolbrain.edu"
                                    className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-[#1D70B8] focus:outline-none focus:ring-2 focus:ring-[#1D70B8]/20"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number (Optional)</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+1 (555) 000-0000"
                                    className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-[#1D70B8] focus:outline-none focus:ring-2 focus:ring-[#1D70B8]/20"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Password Handling: Auto for Student, Manual for others */}
                    {role === 'STUDENT' ? (
                        <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200/80 text-xs text-[#0F3B66]">
                            <Send className="h-4 w-4 text-[#1D70B8] shrink-0" />
                            <span>
                                <strong>Automated Password Delivery:</strong> A temporary password and student code are automatically generated and emailed to the student.
                            </span>
                        </div>
                    ) : (
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Initial Password</label>
                            <div className="relative">
                                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Password123!"
                                    className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-[#1D70B8] focus:outline-none focus:ring-2 focus:ring-[#1D70B8]/20"
                                />
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F3B66] to-[#1D70B8] px-5 py-2 text-xs font-bold text-white shadow-md shadow-[#0F3B66]/20 hover:from-[#0F2942] hover:to-[#0F3B66] transition-all cursor-pointer disabled:opacity-60"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span>Provisioning...</span>
                                </>
                            ) : (
                                <>
                                    <Check className="h-4 w-4" />
                                    <span>Create &amp; Activate Account</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddUserModal;
