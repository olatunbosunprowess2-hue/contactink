'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { User, Shield, ArrowLeft, Briefcase, GraduationCap, Music, Gamepad, Code, MoreHorizontal, ChevronDown, ChevronUp } from 'lucide-react';
import { ProfileSetupData } from '@/lib/types';

interface IdentitySetupProps {
    initialProfiles: ProfileSetupData[];
    onBack: () => void;
    onNext: (updatedProfiles: ProfileSetupData[]) => void;
}

export default function IdentitySetup({ initialProfiles, onBack, onNext }: IdentitySetupProps) {
    const [profiles, setProfiles] = useState<ProfileSetupData[]>(initialProfiles);
    const [expandedProfileId, setExpandedProfileId] = useState<string | null>(initialProfiles[0]?.id || null);

    const updateProfile = (id: string, updates: Partial<ProfileSetupData>) => {
        setProfiles(profiles.map(p => p.id === id ? { ...p, ...updates } : p));
    };

    const updateBlock = (profileId: string, label: string, value: string) => {
        const profile = profiles.find(p => p.id === profileId);
        if (!profile) return;

        const currentBlocks = profile.blocks || [];
        const existingBlockIndex = currentBlocks.findIndex(b => b.label === label);

        let newBlocks;
        if (existingBlockIndex >= 0) {
            newBlocks = [...currentBlocks];
            newBlocks[existingBlockIndex] = { ...newBlocks[existingBlockIndex], value };
        } else {
            newBlocks = [...currentBlocks, { label, value, type: 'text' }];
        }

        updateProfile(profileId, { blocks: newBlocks });
    };

    const handleNext = () => {
        onNext(profiles);
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'business': return Briefcase;
            case 'education': return GraduationCap;
            case 'dating': return Shield;
            case 'music': return Music;
            case 'gamer': return Gamepad;
            case 'developer': return Code;
            case 'other': return MoreHorizontal;
            default: return User;
        }
    };

    const getFieldsForType = (type: string) => {
        switch (type) {
            case 'business':
                return [
                    { label: 'Full Name', placeholder: 'e.g. John Doe' },
                    { label: 'Job Title', placeholder: 'e.g. Senior Product Manager' },
                    { label: 'Company', placeholder: 'e.g. Tech Corp' }
                ];
            case 'dating':
                return [
                    { label: 'Age', placeholder: 'e.g. 28' },
                    { label: 'Location', placeholder: 'e.g. New York, NY' }
                ];
            case 'education':
                return [
                    { label: 'School / University', placeholder: 'e.g. MIT' },
                    { label: 'Major', placeholder: 'e.g. Computer Science' }
                ];
            default:
                return [
                    { label: 'Display Name', placeholder: 'Name shown on profile' }
                ];
        }
    };

    return (
        <div className="max-w-3xl mx-auto px-4 py-12">
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="mb-8"
            >
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors mb-6"
                >
                    <ArrowLeft size={16} />
                    Back
                </button>
                <h1 className="text-4xl font-bold mb-4">Set up your identities</h1>
                <p className="text-zinc-400">Fill in the details for each of your profiles.</p>
            </motion.div>

            <div className="space-y-4">
                {profiles.map((profile, index) => {
                    const Icon = getIcon(profile.type);
                    const isExpanded = expandedProfileId === profile.id;
                    const fields = getFieldsForType(profile.type);

                    return (
                        <motion.div
                            key={profile.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className={cn(
                                "rounded-2xl border transition-all duration-300 overflow-hidden",
                                isExpanded ? "bg-zinc-900/50 border-zinc-700" : "bg-black/30 border-zinc-800 hover:border-zinc-700"
                            )}
                        >
                            <div
                                onClick={() => setExpandedProfileId(isExpanded ? null : profile.id)}
                                className="flex items-center justify-between p-4 cursor-pointer"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={cn("p-2 rounded-lg bg-zinc-800 text-zinc-400")}>
                                        <Icon size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-lg">{profile.title}</h3>
                                        <p className="text-xs text-zinc-500 uppercase tracking-wider">{profile.type}</p>
                                    </div>
                                </div>
                                {isExpanded ? <ChevronUp size={20} className="text-zinc-500" /> : <ChevronDown size={20} className="text-zinc-500" />}
                            </div>

                            <AnimatePresence>
                                {isExpanded && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="border-t border-zinc-800/50"
                                    >
                                        <div className="p-6 space-y-6">
                                            {/* Bio Field */}
                                            <div>
                                                <label className="block text-sm font-medium text-zinc-400 mb-2">
                                                    Bio / Description
                                                </label>
                                                <textarea
                                                    className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 min-h-[100px] resize-none"
                                                    placeholder={`Tell people about your ${profile.type} self...`}
                                                    value={profile.description || ''}
                                                    onChange={(e) => updateProfile(profile.id, { description: e.target.value })}
                                                />
                                            </div>

                                            {/* Dynamic Fields */}
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                {fields.map((field) => (
                                                    <div key={field.label}>
                                                        <label className="block text-sm font-medium text-zinc-400 mb-2">
                                                            {field.label}
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                                            placeholder={field.placeholder}
                                                            value={profile.blocks?.find(b => b.label === field.label)?.value || ''}
                                                            onChange={(e) => updateBlock(profile.id, field.label, e.target.value)}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    );
                })}
            </div>

            <motion.div
                className="flex justify-end mt-12"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <button
                    onClick={handleNext}
                    className="px-8 py-3 rounded-full bg-white text-black font-semibold hover:scale-105 active:scale-95 transition-all duration-300"
                >
                    Complete Setup
                </button>
            </motion.div>
        </div>
    );
}
