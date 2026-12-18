'use client';

import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-white text-white selection:bg-blue-500/30 font-sans">
            <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-black to-black -z-10" />

            <Sidebar />
            <Header />

            <main className="pt-24 md:pl-72 pr-8 pb-12 min-h-screen">
                {children}
            </main>
        </div>
    );
}
