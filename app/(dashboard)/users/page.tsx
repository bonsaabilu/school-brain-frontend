"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function UsersRedirectPage() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/superadmin?tab=ALL_USERS');
    }, [router]);

    return (
        <div className="flex items-center justify-center min-h-[50vh]">
            <div className="flex items-center gap-3 text-slate-400 text-sm">
                <span className="h-4 w-4 rounded-full border-2 border-slate-600 border-t-sky-400 animate-spin" />
                <span>Redirecting to registered accounts directory...</span>
            </div>
        </div>
    );
}
