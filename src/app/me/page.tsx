'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    ArrowLeft, Plus, Edit3, MoreHorizontal, Archive, Trash2, Share2, Eye,
    User, GraduationCap, Sparkles, Briefcase, Heart, Users, Music, Gamepad2, Code2, LucideIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/lib/StoreProvider';
import { PrivyLink, LinkType } from '@/lib/types';

const TYPE_CONFIG: Record<LinkType, { label: string; icon: LucideIcon; color: string; bgColor: string }> = {
    personal: { label: 'Personal', icon: User, color: 'text-blue-600', bgColor: 'bg-blue-100' },
    education: { label: 'Education', icon: GraduationCap, color: 'text-teal-600', bgColor: 'bg-teal-100' },
    creator: { label: 'Creator', icon: Sparkles, color: 'text-pink-600', bgColor: 'bg-pink-100' },
    business: { label: 'Work', icon: Briefcase, color: 'text-emerald-600', bgColor: 'bg-emerald-100' },
    dating: { label: 'Dating', icon: Heart, color: 'text-rose-600', bgColor: 'bg-rose-100' },
    social: { label: 'Social', icon: Users, color: 'text-sky-600', bgColor: 'bg-sky-100' },
    music: { label: 'Music', icon: Music, color: 'text-violet-600', bgColor: 'bg-violet-100' },
    gamer: { label: 'Gaming', icon: Gamepad2, color: 'text-indigo-600', bgColor: 'bg-indigo-100' },
    developer: { label: 'Developer', icon: Code2, color: 'text-zinc-700', bgColor: 'bg-zinc-200' },
    other: { label: 'Custom', icon: MoreHorizontal, color: 'text-purple-600', bgColor: 'bg-purple-100' },
};

export default function MePage() {
    const router = useRouter();
    const { links, isLoaded, deleteLink, archiveLink } = useAppStore();

    const activeLinks = links.filter(l => !l.archivedAt);
    const archivedLinks = links.filter(l => !!l.archivedAt);

    if (!isLoaded) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-10 h-10 border-2 border-gray-200 border-t-blue-500 rounded-full"
                />
            </div>
        );
    }

    const ProfileCard = ({ link }: { link: PrivyLink }) => {
        const config = TYPE_CONFIG[link.type || 'other'];
        const Icon = config.icon;

        return (
            <motion.div
                whileHover={{ y: -4 }}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all overflow-hidden"
            >
                {/* Header */}
                <div className="p-5 border-b border-gray-100">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div
                                className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg"
                                style={{ backgroundColor: (link.themeColor || '#3b82f6') + '20', color: link.themeColor || '#3b82f6' }}
                            >
                                {link.profilePhoto ? (
                                    <img src={link.profilePhoto} alt="" className="w-full h-full object-cover rounded-xl" />
                                ) : (
                                    link.title.charAt(0).toUpperCase()
                                )}
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">{link.title}</h3>
                                <p className="text-xs text-gray-500">/{link.slug}</p>
                            </div>
                        </div>
                        <span className={cn("px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider", config.bgColor, config.color)}>
                            {config.label}
                        </span>
                    </div>
                    {link.bio && (
                        <p className="mt-3 text-sm text-gray-600 line-clamp-2">{link.bio}</p>
                    )}
                </div>

                {/* Actions */}
                <div className="px-4 py-3 flex items-center justify-between bg-gray-50/50">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Icon size={14} className={config.color} />
                        <span>{link.blocks.length} blocks</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => router.push(`/edit/${link.id}`)}
                            className="p-2 rounded-lg hover:bg-white text-gray-600 hover:text-blue-600 transition-colors"
                            title="Edit"
                        >
                            <Edit3 size={14} />
                        </button>
                        <button
                            onClick={() => window.open(`/${link.slug}`, '_blank')}
                            className="p-2 rounded-lg hover:bg-white text-gray-600 hover:text-green-600 transition-colors"
                            title="Preview"
                        >
                            <Eye size={14} />
                        </button>
                        <button
                            onClick={() => archiveLink(link.id)}
                            className="p-2 rounded-lg hover:bg-white text-gray-600 hover:text-amber-600 transition-colors"
                            title="Archive"
                        >
                            <Archive size={14} />
                        </button>
                    </div>
                </div>
            </motion.div>
        );
    };

    return (
        <main className="min-h-screen bg-slate-50 pb-20">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-200">
                <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900">My Profiles</h1>
                            <p className="text-xs text-gray-500">{activeLinks.length} active • {archivedLinks.length} archived</p>
                        </div>
                    </div>
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-zinc-900 rounded-xl font-bold text-sm hover:bg-white transition-colors shadow-md"
                    >
                        <Plus size={16} />
                        New Profile
                    </button>
                </div>
            </header>

            <div className="max-w-4xl mx-auto px-6 py-8">
                {/* Active Profiles */}
                <section className="mb-10">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4">Active Profiles</h2>
                    {activeLinks.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
                            <p className="text-gray-500 mb-4">You haven't created any profiles yet.</p>
                            <button
                                onClick={() => router.push('/dashboard')}
                                className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-500 transition-colors"
                            >
                                Create Your First Profile
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {activeLinks.map(link => (
                                <ProfileCard key={link.id} link={link} />
                            ))}
                        </div>
                    )}
                </section>

                {/* Archived Profiles */}
                {archivedLinks.length > 0 && (
                    <section>
                        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Archived</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-60">
                            {archivedLinks.map(link => (
                                <ProfileCard key={link.id} link={link} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </main>
    );
}
