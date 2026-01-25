'use client';

import React from 'react';
import { User, GraduationCap, MoreHorizontal, Check, Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { LinkType } from '@/lib/types';
import { ProfileSetupData } from '@/app/onboarding/page';

const USE_CASES = [
    {
        id: 'personal' as LinkType,
        title: 'Personal',
        description: 'Friends, family, and private life.',
        icon: User,
        color: 'blue',
        accent: 'bg-blue-500/20 text-blue-400 border-blue-500/50',
        selectedAccent: 'bg-blue-500 text-white border-blue-500'
    },
    {
        id: 'education' as LinkType,
        title: 'Education / Career',
        description: 'School, work, and professional networking.',
        icon: GraduationCap,
        color: 'emerald',
        accent: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50',
        selectedAccent: 'bg-emerald-500 text-white border-emerald-500'
    },
    {
        id: 'other' as LinkType,
        title: 'Other',
        description: 'Custom profiles for any purpose.',
        icon: MoreHorizontal,
        color: 'purple',
        accent: 'bg-purple-500/20 text-purple-400 border-purple-500/50',
        selectedAccent: 'bg-purple-500 text-white border-purple-500'
    },
    // Adding 'business' and 'dating' to match existing logic if needed, 
    // or assume they map to one of the above or I should update this list later. 
    // The previous code had 'business' and 'dating' in logic but they weren't in the USE_CASES list shown. 
    // I will add them to be safe, as IdentitySetup handled them.
    {
        id: 'business' as LinkType,
        title: 'Business',
        description: 'Corporate and professional identity.',
        icon: User, // TODO: Use better icon
        color: 'slate',
        accent: 'bg-slate-500/20 text-slate-400 border-slate-500/50',
        selectedAccent: 'bg-slate-500 text-white border-slate-500'
    },
    {
        id: 'dating' as LinkType,
        title: 'Dating',
        description: 'Private and secure dating profile.',
        icon: User, // TODO: Use better icon
        color: 'pink',
        accent: 'bg-pink-500/20 text-pink-400 border-pink-500/50',
        selectedAccent: 'bg-pink-500 text-white border-pink-500'
    }
];

interface UseCaseSelectorProps {
    profiles: ProfileSetupData[];
    onProfilesChange: (profiles: ProfileSetupData[]) => void;
    onNext: () => void;
}

export default function UseCaseSelector({ profiles, onProfilesChange, onNext }: UseCaseSelectorProps) {

    const addProfile = (type: LinkType) => {
        const count = profiles.filter(p => p.type === type).length + 1;
        const uc = USE_CASES.find(u => u.id === type);
        const defaultTitle = `${uc?.title || type} ${count}`;

        onProfilesChange([
            ...profiles,
            {
                id: Math.random().toString(36).substr(2, 9),
                type,
                title: defaultTitle
            }
        ]);
    };

    const removeProfile = (id: string) => {
        onProfilesChange(profiles.filter(p => p.id !== id));
    };

    const updateProfileTitle = (id: string, title: string) => {
        onProfilesChange(profiles.map(p => p.id === id ? { ...p, title } : p));
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-12"
            >
                <h1 className="text-4xl font-bold mb-4 tracking-tight">Create Your Identities</h1>
                <p className="text-zinc-400 text-lg">Add as many profiles as you need. "One User, Many Faces".</p>
            </motion.div>

            {/* Use Case Buttons */}
            <div className="flex flex-wrap justify-center gap-3 mb-8">
                {USE_CASES.map((uc) => {
                    const Icon = uc.icon;
                    const count = profiles.filter(p => p.type === uc.id).length;

                    return (
                        <button
                            key={uc.id}
                            onClick={() => addProfile(uc.id)}
                            className={cn(
                                "flex items-center gap-2 px-4 py-2.5 rounded-full border transition-all duration-300",
                                count > 0
                                    ? uc.selectedAccent
                                    : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-800"
                            )}
                        >
                            <Icon size={16} />
                            <span className="font-medium">{uc.title}</span>
                            {count > 0 && (
                                <span className="ml-1 w-5 h-5 flex items-center justify-center bg-white/20 rounded-full text-xs box-content">
                                    {count}
                                </span>
                            )}
                            <Plus size={14} className="ml-1 opacity-50" />
                        </button>
                    );
                })}
            </div>

            {/* Selected Profiles List */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                    {profiles.map((profile) => {
                        const uc = USE_CASES.find(u => u.id === profile.type);
                        const Icon = uc?.icon || User;

                        return (
                            <motion.div
                                key={profile.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className={cn(
                                    "relative p-4 rounded-2xl border bg-black/50 group",
                                    uc?.color === 'blue' && "border-blue-500/30 shadow-[0_0_15px_-5px_rgba(59,130,246,0.3)]",
                                    uc?.color === 'emerald' && "border-emerald-500/30 shadow-[0_0_15px_-5px_rgba(16,185,129,0.3)]",
                                    uc?.color === 'purple' && "border-purple-500/30 shadow-[0_0_15px_-5px_rgba(168,85,247,0.3)]",
                                    uc?.color === 'slate' && "border-slate-500/30 shadow-[0_0_15px_-5px_rgba(100,116,139,0.3)]",
                                    uc?.color === 'pink' && "border-pink-500/30 shadow-[0_0_15px_-5px_rgba(236,72,153,0.3)]"
                                )}
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div className={cn("p-2 rounded-lg", uc?.accent)}>
                                        <Icon size={16} />
                                    </div>
                                    <button
                                        onClick={() => removeProfile(profile.id)}
                                        className="text-zinc-500 hover:text-red-400 p-1 rounded-md hover:bg-red-400/10 transition-colors"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    value={profile.title}
                                    onChange={(e) => updateProfileTitle(profile.id, e.target.value)}
                                    className="w-full bg-transparent text-lg font-semibold placeholder-zinc-600 focus:outline-none focus:ring-0 border-none p-0"
                                    autoFocus
                                />
                                <p className="text-sm text-zinc-500 mt-1">{uc?.title}</p>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>

            {profiles.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-end mt-12"
                >
                    <button
                        onClick={onNext}
                        className="px-8 py-3 rounded-full bg-white text-black font-semibold hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2"
                    >
                        Continue
                        <div className="w-5 h-5 rounded-full bg-black text-white flex items-center justify-center text-xs">
                            {profiles.length}
                        </div>
                    </button>
                </motion.div>
            )}
        </div>
    );
}
