'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { api } from '@/lib/api';
import { Plus, ExternalLink, Edit2, User, Trash2, Share2, Palette } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import ShareModal from '@/components/dashboard/ShareModal';
import { isDemoMode, getDemoUser, getDemoProfiles, saveDemoProfiles } from '@/lib/demo-auth';

export default function DashboardPage() {
    const router = useRouter();
    const [profiles, setProfiles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [shareProfile, setShareProfile] = useState<any | null>(null);

    useEffect(() => {
        const loadProfiles = async () => {
            if (isDemoMode) {
                if (!getDemoUser()) { router.push('/onboarding'); return; }
                setProfiles(getDemoProfiles());
                setLoading(false);
                return;
            }
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/onboarding');
                return;
            }

            try {
                const userProfiles = await api.getUserProfiles(user.id);
                setProfiles(userProfiles || []);
            } catch (error) {
                console.error('Error loading profiles:', error);
            } finally {
                setLoading(false);
            }
        };

        loadProfiles();
    }, [router]);

    if (loading) {
        return <div className="text-zinc-500">Loading your ink...</div>;
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">My Profiles</h1>
                    <p className="text-zinc-400">Manage your digital identities from one place.</p>
                </div>
                <button className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full font-semibold hover:scale-105 active:scale-95 transition-all">
                    <Plus size={20} />
                    New Profile
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {profiles.map((profile, index) => (
                    <motion.div
                        key={profile.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="group relative bg-white/50 border border-zinc-200 rounded-3xl overflow-hidden hover:border-zinc-300 transition-colors"
                    >
                        {/* Card Header with Theme Color */}
                        <div className={cn("h-32 w-full bg-gradient-to-br opacity-50",
                            profile.type === 'business' ? "from-blue-900 to-slate-900" :
                                profile.type === 'dating' ? "from-pink-900 to-rose-900" :
                                    "from-purple-900 to-zinc-900"
                        )} />

                        <div className="p-6 relative">
                            {/* Profile Icon */}
                            <div className="absolute -top-10 left-6 p-4 rounded-2xl bg-white border border-zinc-200 shadow-xl">
                                <User size={32} className="text-zinc-900" />
                            </div>

                            <div className="mt-8">
                                <h3 className="text-xl font-bold mb-1">{profile.title}</h3>
                                <div className="flex items-center gap-2 text-sm text-zinc-500 mb-4">
                                    <span className="capitalize px-2 py-0.5 rounded-md bg-zinc-100 border border-zinc-300 text-xs">
                                        {profile.type}
                                    </span>
                                    <span>•</span>
                                    <span>{profile.slug}</span>
                                </div>
                                <p className="text-zinc-400 text-sm line-clamp-2 min-h-[40px]">
                                    {profile.bio || "No bio set."}
                                </p>
                            </div>

                            {/* Actions Row */}
                            <div className="flex gap-2 mt-6 pt-6 border-t border-zinc-200">
                                <button className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-700 text-sm font-medium transition-colors">
                                    <Edit2 size={16} />
                                    Edit
                                </button>

                                <button
                                    onClick={() => router.push(`/dashboard/design/${profile.id}`)}
                                    className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-sm font-medium transition-colors"
                                >
                                    <Palette size={16} />
                                    Studio
                                </button>

                                <button
                                    onClick={() => setShareProfile(profile)}
                                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors"
                                >
                                    <Share2 size={16} />
                                </button>

                                <button
                                    onClick={async (e) => {
                                        e.stopPropagation();
                                        if (confirm("Are you sure you want to delete this profile?")) {
                                            try {
                                                if (isDemoMode) saveDemoProfiles(profiles.filter(p => p.id !== profile.id));
                                                else await api.deleteProfile(profile.id);
                                                setProfiles(profiles.filter(p => p.id !== profile.id));
                                            } catch (err) {
                                                alert("Failed to delete profile");
                                                console.error(err);
                                            }
                                        }
                                    }}
                                    className="px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}

                {/* Create New Card (Empty State) */}
                <button className="group relative h-full min-h-[300px] flex flex-col items-center justify-center gap-4 bg-white/20 border border-dashed border-zinc-200 rounded-3xl hover:bg-white/50 hover:border-zinc-300 transition-all">
                    <div className="p-4 rounded-full bg-zinc-100 group-hover:scale-110 transition-transform">
                        <Plus size={32} className="text-zinc-400" />
                    </div>
                    <p className="font-semibold text-zinc-400">Create New Profile</p>
                </button>
            </div>

            {/* Share Modal */}
            <ShareModal
                isOpen={!!shareProfile}
                onClose={() => setShareProfile(null)}
                profile={shareProfile}
            />
        </div>
    );
}
