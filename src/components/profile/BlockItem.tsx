'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
    GripVertical,
    Trash2,
    Globe,
    Lock,
    ExternalLink,
    Phone,
    MessageSquare,
    Zap,
    Mail,
    CreditCard,
    MapPin,
    AtSign,
    FileText,
    Sparkles,
    Facebook,
    LucideIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BlockType, BlockPrivacy } from '@/lib/types';

const BLOCK_ICONS: Record<BlockType, LucideIcon> = {
    url: ExternalLink,
    call: Phone,
    sms: MessageSquare,
    whatsapp: Zap,
    payment: CreditCard,
    email: Mail,
    address: MapPin,
    social: AtSign,
    text: FileText,
    custom: Sparkles,
    facebook: Facebook,
};

interface BlockItemProps {
    id: string;
    type: BlockType;
    label: string;
    value: string;
    privacy: BlockPrivacy;
    onDelete: () => void;
    onTogglePrivacy: () => void;
}

export default function BlockItem({ type, label, value, privacy, onDelete, onTogglePrivacy }: BlockItemProps) {
    const Icon = BLOCK_ICONS[type];
    const isVaulted = privacy === 'vaulted';

    return (
        <motion.div
            layout
            className="p-4 rounded-2xl bg-white border border-zinc-200 flex items-center gap-4 group"
        >
            <div className="cursor-grab text-zinc-700 hover:text-zinc-500 transition-colors">
                <GripVertical size={20} />
            </div>

            <div className={cn(
                "p-3 rounded-xl",
                isVaulted ? "bg-purple-500/10 text-purple-400" : "bg-white/5 text-white"
            )}>
                <Icon size={20} />
            </div>

            <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm text-zinc-300 truncate">{label}</h4>
                <p className="text-xs text-zinc-500 truncate">{value || 'No value set'}</p>
            </div>

            {/* Privacy Badge */}
            <div className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
                isVaulted
                    ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                    : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
            )}>
                {isVaulted ? <Lock size={12} /> : <Globe size={12} />}
                {isVaulted ? 'Vaulted' : 'Global'}
            </div>

            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                    onClick={onTogglePrivacy}
                    className={cn(
                        "p-2 rounded-lg transition-all",
                        isVaulted
                            ? "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                            : "bg-purple-500/10 text-purple-400 hover:bg-purple-500/20"
                    )}
                    title={isVaulted ? "Make Global" : "Make Vaulted"}
                >
                    {isVaulted ? <Globe size={18} /> : <Lock size={18} />}
                </button>
                <button
                    onClick={onDelete}
                    className="p-2 rounded-lg hover:bg-red-500/10 text-zinc-500 hover:text-red-400 transition-all"
                >
                    <Trash2 size={18} />
                </button>
            </div>
        </motion.div>
    );
}
