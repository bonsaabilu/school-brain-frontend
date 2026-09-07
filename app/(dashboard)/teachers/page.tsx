"use client";

import React, { useEffect, useState } from 'react';
import { TeacherTable } from '@/components/teachers/TeacherTable';

export default function TeachersPage() {
    const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

    useEffect(() => {
        try {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                const user = JSON.parse(storedUser);
                const role = (user?.role || '').toUpperCase();
                if (role === 'TEACHER') {
                    window.location.href = '/teacher-dashboard';
                    return;
                }
                if (role === 'STUDENT') {
                    window.location.href = '/student-dashboard';
                    return;
                }
            }
        } catch {}
        setIsAuthorized(true);
    }, []);

    if (isAuthorized === null) {
        return null;
    }

    return (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-16">
            <TeacherTable />
        </div>
    );
}
