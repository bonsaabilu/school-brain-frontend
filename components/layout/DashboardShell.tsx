"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, Suspense } from 'react';
import { SuperAdminSidebar } from '@/components/superadmin/SuperAdminSidebar';
import { SuperAdminProfileModal } from '@/components/superadmin/SuperAdminProfileModal';
import { fetchApi } from '@/lib/api';

interface SidebarContextType {
    isSidebarOpen: boolean;
    toggleSidebar: () => void;
    setIsSidebarOpen: (open: boolean) => void;
    pendingCount: number;
    refreshPendingCount: () => void;
}

const SidebarContext = createContext<SidebarContextType>({
    isSidebarOpen: true,
    toggleSidebar: () => {},
    setIsSidebarOpen: () => {},
    pendingCount: 0,
    refreshPendingCount: () => {},
});

export const useSidebar = () => useContext(SidebarContext);

export function DashboardShell({ children }: { children: React.ReactNode }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [adminName, setAdminName] = useState('System Administrator');
    const [adminEmail, setAdminEmail] = useState('admin@schoolbrain.edu');
    const [pendingCount, setPendingCount] = useState(0);

    // Initial check for responsive screen size on mount
    useEffect(() => {
        if (typeof window !== 'undefined') {
            if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
            }
            try {
                const storedUser = localStorage.getItem('user');
                if (storedUser) {
                    const user = JSON.parse(storedUser);
                    const userRole = (user?.role || '').toUpperCase();
                    if (userRole === 'TEACHER') {
                        window.location.href = '/teacher-dashboard';
                        return;
                    }
                    if (userRole === 'STUDENT') {
                        window.location.href = '/student-dashboard';
                        return;
                    }
                    if (user.firstName) {
                        setAdminName(`${user.firstName} ${user.lastName || ''}`.trim());
                    }
                    if (user.email) {
                        setAdminEmail(user.email);
                    }
                }
            } catch (e) {
                console.error('Error reading user data:', e);
            }
        }
    }, []);

    const fetchPendingCount = useCallback(async () => {
        try {
            const data = await fetchApi('/users');
            if (Array.isArray(data)) {
                const pending = data.filter((u: any) => !u.isActive).length;
                setPendingCount(pending);
            }
        } catch (e) {
            // Non-admin users or auth failures fail silently
        }
    }, []);

    useEffect(() => {
        fetchPendingCount();
    }, [fetchPendingCount]);

    const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

    return (
        <SidebarContext.Provider
            value={{
                isSidebarOpen,
                toggleSidebar,
                setIsSidebarOpen,
                pendingCount,
                refreshPendingCount: fetchPendingCount,
            }}
        >
            <div className="relative min-h-[calc(100vh-4rem)] flex flex-col">
                {/* Persistent Left-Pinned Sidebar */}
                <Suspense fallback={null}>
                    <SuperAdminSidebar
                        isOpen={isSidebarOpen}
                        onToggle={toggleSidebar}
                        pendingCount={pendingCount}
                        adminName={adminName}
                        adminEmail={adminEmail}
                        onOpenProfile={() => setIsProfileOpen(true)}
                    />
                </Suspense>

                {/* Main Content with dynamic padding matching sidebar state */}
                <div
                    className={`flex-1 flex flex-col transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isSidebarOpen ? 'lg:pl-72' : 'lg:pl-20'
                    }`}
                >
                    {children}
                </div>

                {/* Profile Modal triggered from sidebar */}
                <SuperAdminProfileModal
                    isOpen={isProfileOpen}
                    onClose={() => setIsProfileOpen(false)}
                    adminName={adminName}
                    adminEmail={adminEmail}
                />
            </div>
        </SidebarContext.Provider>
    );
}

export default DashboardShell;
