'use client';

import React from 'react';
import { Power, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface GlobalToggleProps {
    isDark: boolean;
    onToggle: () => void;
}

export default function GlobalToggle({ isDark, onToggle }: GlobalToggleProps) {
    return (
        <div className="flex items-center justify-between p-6 rounded-3xl bg-zinc-900 border border-zinc-800">
            <div className="flex items-center gap-4">
                <div className={cn(
                    "p-3 rounded-2xl transition-colors duration-500",
                    isDark ? "bg-red-500/10 text-red-500" : "bg-emerald-500/10 text-emerald-500"
                )}>
                    {isDark ? <ShieldAlert size={24} /> : <Power size={24} />}
                </div>
                <div>
                    <h3 className="text-xl font-bold">{isDark ? "Ghost Protocol Active" : "Global Status: Online"}</h3>
                    <p className="text-zinc-500 text-sm">
                        {isDark
                            ? "All links are currently hidden from public view."
                            : "Your active links are visible according to their settings."
                        }
                    </p>
                </div>
            </div>

            <button
                onClick={onToggle}
                className={cn(
                    "relative w-16 h-8 rounded-full transition-all duration-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black",
                    isDark ? "bg-red-600 focus:ring-red-500" : "bg-zinc-700 focus:ring-zinc-400"
                )}
            >
                <motion.div
                    className="absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-lg"
                    animate={{ x: isDark ? 32 : 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
            </button>
        </div>
    );
}
