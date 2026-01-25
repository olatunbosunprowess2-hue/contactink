'use client';

import React from 'react';
import LinkCard from './LinkCard';
import { LinkType } from '@/lib/types';
import { PlusCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface LinkCarouselProps {
    links: any[];
    onAdd: () => void;
}

export default function LinkCarousel({ links, onAdd }: LinkCarouselProps) {
    return (
        <div className="relative">
            <div className="flex gap-6 overflow-x-auto pb-8 snap-x no-scrollbar px-1">
                {links.map((link) => (
                    <div key={link.id} className="min-w-[280px] w-[320px] snap-center">
                        <LinkCard {...link} />
                    </div>
                ))}

                {/* Add Card */}
                <motion.button
                    onClick={onAdd}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="min-w-[280px] w-[320px] aspect-[4/5] rounded-[2.5rem] border-2 border-dashed border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/40 transition-all flex flex-col items-center justify-center gap-4 group"
                >
                    <div className="p-4 bg-zinc-900 rounded-2xl group-hover:bg-zinc-800 transition-colors">
                        <PlusCircle size={32} className="text-zinc-500 group-hover:text-white" />
                    </div>
                    <span className="text-zinc-500 font-bold group-hover:text-white">Create New Identity</span>
                </motion.button>
            </div>
        </div>
    );
}
