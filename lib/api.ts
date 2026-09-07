export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface ApiResponse<T = any> {
    data?: T;
    message?: string;
    [key: string]: any;
}

export async function fetchApi<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = typeof window !== 'undefined'
        ? (localStorage.getItem('accessToken') || localStorage.getItem('token'))
        : null;

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...((options.headers as Record<string, string>) || {}),
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        // Only trigger session clear & redirect if it is NOT the login attempt failing
        if (response.status === 401 && endpoint !== '/auth/login') {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('token');
                localStorage.removeItem('accessToken');
                localStorage.removeItem('user');
                document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
                window.location.href = '/login';
            }
        }

        const errorData = await response.json().catch(() => ({}));

        let errorMessage = 'API request failed';
        if (Array.isArray(errorData.message)) {
            errorMessage = errorData.message.join(', ');
        } else if (typeof errorData.message === 'string') {
            errorMessage = errorData.message;
        } else if (typeof errorData.error === 'string') {
            errorMessage = errorData.error;
        }

        throw new Error(errorMessage);
    }

    return response.json();
}

export const api = {
    get: async <T = any>(endpoint: string, options?: RequestInit): Promise<{ data: T }> => {
        const data = await fetchApi<T>(endpoint, { ...options, method: 'GET' });
        return { data };
    },
    post: async <T = any>(endpoint: string, body?: any, options?: RequestInit): Promise<{ data: T }> => {
        const data = await fetchApi<T>(endpoint, {
            ...options,
            method: 'POST',
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
        return { data };
    },
    put: async <T = any>(endpoint: string, body?: any, options?: RequestInit): Promise<{ data: T }> => {
        const data = await fetchApi<T>(endpoint, {
            ...options,
            method: 'PUT',
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
        return { data };
    },
    patch: async <T = any>(endpoint: string, body?: any, options?: RequestInit): Promise<{ data: T }> => {
        const data = await fetchApi<T>(endpoint, {
            ...options,
            method: 'PATCH',
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
        return { data };
    },
    delete: async <T = any>(endpoint: string, options?: RequestInit): Promise<{ data: T }> => {
        const data = await fetchApi<T>(endpoint, { ...options, method: 'DELETE' });
        return { data };
    },
};
