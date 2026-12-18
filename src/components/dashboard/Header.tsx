'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Bell } from 'lucide-react';

export default function Header() {
    const [email, setEmail] = useState<string | null>(null);

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) setEmail(user.email ?? null);
        };
        getUser();
    }, []);

    return (
        <header className="h-20 border-b border-zinc-200 bg-white/70 backdrop-blur-xl fixed top-0 right-0 left-0 md:left-64 z-40 flex items-center justify-between px-8">
            <div className="flex flex-col">
                <h2 className="text-xl font-semibold">Dashboard</h2>
                <p className="text-sm text-zinc-500">Welcome back{email ? `, ${email.split('@')[0]}` : ''}</p>
            </div>

            <div className="flex items-center gap-4">
                <button className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full transition-colors">
                    <Bell size={20} />
                </button>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 border-2 border-black" />
            </div>
        </header>
    );
}
