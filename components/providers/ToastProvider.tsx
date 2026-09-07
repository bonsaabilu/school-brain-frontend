"use client";

import React from 'react';
import { Toaster } from 'react-hot-toast';

export default function ToastProvider() {
    return (
        <Toaster
            position="top-right"
            reverseOrder={false}
            gutter={8}
            toastOptions={{
                duration: 4000,
                style: {
                    background: '#0F2942',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '14px',
                    padding: '12px 18px',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.3)',
                },
                success: {
                    iconTheme: {
                        primary: '#10B981',
                        secondary: '#ffffff',
                    },
                    style: {
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                    },
                },
                error: {
                    iconTheme: {
                        primary: '#EF4444',
                        secondary: '#ffffff',
                    },
                    style: {
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                    },
                },
            }}
        />
    );
}
