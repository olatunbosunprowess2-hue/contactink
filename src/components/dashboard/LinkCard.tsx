'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Share2, Edit2, BarChart3, MoreVertical, User, GraduationCap, MoreHorizontal, LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LinkType } from '@/lib/types';

interface LinkCardProps {
    id: string;
    type: LinkType;
    title: string;
    slug: string;
    ghostId: string;
    status: 'active' | 'approval' | 'inactive';
    onEdit?: () => void;
    onShare?: () => void;
}

const TYPE_CONFIG: Record<LinkType, { icon: LucideIcon; color: string; bg: string; border: string }> = {
    personal: { icon: User, color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-500/20' },
    education: { icon: GraduationCap, color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-500/20' },
    other: { icon: MoreHorizontal, color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-500/20' },
};

const STATUS_CONFIG = {
    active: { label: 'Visible', color: 'bg-emerald-500' },
    approval: { label: 'Approval Mode', color: 'bg-yellow-500' },
    inactive: { label: 'Sleeping', color: 'bg-zinc-500' },
};

export default function LinkCard({ type, title, slug, ghostId, status, onEdit, onShare }: LinkCardProps) {
    const config = TYPE_CONFIG[type] || TYPE_CONFIG.other;
    const Icon = config.icon;

    return (
        <motion.div
            whileHover={{ y: -4 }}
            className={cn(
                "group relative w-full aspect-[4/5] p-6 rounded-[2.5rem] bg-zinc-900 border border-zinc-800 overflow-hidden transition-all duration-300",
                "flex flex-col justify-between"
            )}
        >
            {/* Status Badge */}
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/5 text-[10px] font-bold uppercase tracking-wider">
                    <div className={cn("w-2 h-2 rounded-full", STATUS_CONFIG[status].color)} />
                    {STATUS_CONFIG[status].label}
                </div>
                <button className="p-2 rounded-full hover:bg-white/5 transition-colors">
                    <MoreVertical size={16} className="text-zinc-500" />
                </button>
            </div>

            {/* Main Info */}
            <div className="relative z-10">
                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6", config.bg)}>
                    <Icon className={config.color} size={28} />
                </div>
                <h3 className="text-2xl font-bold mb-1 group-hover:text-white transition-colors">{title}</h3>
                <p className="text-zinc-500 font-mono text-sm mb-4">numberink/{slug} <span className="text-zinc-700 ml-1">• {ghostId}</span></p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
                <button
                    onClick={onShare}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 rounded-2xl text-white font-semibold transition-all"
                >
                    <Share2 size={16} />
                    Share
                </button>
                <button
                    onClick={onEdit}
                    className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-white transition-all"
                >
                    <Edit2 size={16} />
                </button>
                <button className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-white transition-all">
                    <BarChart3 size={16} />
                </button>
            </div>

            {/* Decorative Gradient */}
            <div className={cn(
                "absolute -bottom-24 -right-24 w-64 h-64 blur-[100px] rounded-full opacity-20 pointer-events-none transition-all duration-500 group-hover:opacity-30",
                config.bg.replace('bg-', 'bg-')
            )} />
        </motion.div>
    );
}
