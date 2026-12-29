// providers/AuthProvider.tsx
'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { User, Role, AuthState } from '@/types/auth';
import { api } from '@/lib/api';

interface AuthContextType extends AuthState {
    login: (accessToken: string, user: User) => void;
    logout: () => void;
    updateUser: (user: Partial<User>) => void;
    hasRole: (roles: Role | Role[]) => boolean;
    hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [state, setState] = useState<AuthState>({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: true,
    });

    // Rehydrate session on initial mount
    useEffect(() => {
        const initializeAuth = async () => {
            const token = localStorage.getItem('accessToken');

            if (!token) {
                setState({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
                return;
            }

            try {
                // Fetch fresh user metadata and permissions from NestJS backend
                const response = await api.get<User>('/auth/me');

                setState({
                    user: response.data,
                    accessToken: token,
                    isAuthenticated: true,
                    isLoading: false,
                });
            } catch (error) {
                // Clear invalid or expired tokens
                localStorage.removeItem('token');
                localStorage.removeItem('accessToken');
                localStorage.removeItem('user');
                document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
                setState({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
            }
        };

        initializeAuth();
    }, []);

    // Handle user login
    const login = useCallback((accessToken: string, user: User) => {
        localStorage.setItem('accessToken', accessToken);
        // Set cookie for Next.js middleware / SSR checks
        document.cookie = `accessToken=${accessToken}; path=/; max-age=86400; SameSite=Lax`;

        setState({
            user,
            accessToken,
            isAuthenticated: true,
            isLoading: false,
        });

        if (user.role === 'STUDENT') {
            router.push('/student-dashboard');
        } else if (user.role === 'TEACHER') {
            router.push('/teacher-dashboard');
        } else if (user.role === 'SUPER_ADMIN') {
            router.push('/superadmin');
        } else if (user.role === 'PARENT') {
            router.push('/parents');
        } else {
            router.push('/dashboard');
        }
    }, [router]);

    // Handle user logout
    const logout = useCallback(async () => {
        try {
            await api.post('/auth/logout');
        } catch {
            // Best-effort server token revocation
        }
        localStorage.removeItem('token');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';

        setState({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isLoading: false,
        });

        router.push('/login');
    }, [router]);

    // Update user profile locally after updates
    const updateUser = useCallback((updatedFields: Partial<User>) => {
        setState((prevState) => ({
            ...prevState,
            user: prevState.user ? { ...prevState.user, ...updatedFields } : null,
        }));
    }, []);

    // Check if current user has required role(s)
    const hasRole = useCallback(
        (roles: Role | Role[]) => {
            if (!state.user) return false;
            const allowedRoles = Array.isArray(roles) ? roles : [roles];
            return allowedRoles.includes(state.user.role);
        },
        [state.user]
    );

    // Check if current user has a specific permission string
    const hasPermission = useCallback(
        (permission: string) => {
            if (!state.user?.permissions) return false;
            return state.user.permissions.includes(permission);
        },
        [state.user]
    );

    return (
        <AuthContext.Provider
            value={{
                ...state,
                login,
                logout,
                updateUser,
                hasRole,
                hasPermission,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook for accessing Auth Context
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}