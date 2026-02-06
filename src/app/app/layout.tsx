"use client";

import { GamificationProvider } from '@/contexts/GamificationContext';

export default function AppLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <GamificationProvider>
            {children}
        </GamificationProvider>
    );
}
