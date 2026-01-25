'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LayoutGrid, Settings, LogOut, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase/client';

export default function Sidebar() {
    const router = useRouter();
    const pathname = usePathname();

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    const navItems = [
        { label: 'My Profiles', icon: LayoutGrid, href: '/dashboard' },
        { label: 'My Network', icon: Users, href: '/dashboard/network' },
        // { label: 'Create New', icon: Plus, href: '/dashboard/create' }, // Modal preferred usually
        { label: 'Settings', icon: Settings, href: '/dashboard/settings' },
    ];

    return (
        <aside className="w-64 h-screen fixed left-0 top-0 bg-black/50 border-r border-zinc-800 backdrop-blur-xl hidden md:flex flex-col z-50">
            <div className="p-6 border-b border-zinc-900">
                <div className="flex items-center gap-2 font-bold text-xl tracking-tighter">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">C</div>
                    ContactInk
                </div>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {navItems.map((item) => (
                    <button
                        key={item.href}
                        onClick={() => router.push(item.href)}
                        className={cn(
                            "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium",
                            pathname === item.href
                                ? "bg-white text-black shadow-lg"
                                : "text-zinc-500 hover:text-white hover:bg-zinc-900"
                        )}
                    >
                        <item.icon size={20} />
                        {item.label}
                    </button>
                ))}
            </nav>

            <div className="p-4 border-t border-zinc-900">
                <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-400/10 transition-all font-medium"
                >
                    <LogOut size={20} />
                    Sign Out
                </button>
            </div>
        </aside>
    );
}
