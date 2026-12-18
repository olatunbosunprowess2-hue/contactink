'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, Share2, Download, ExternalLink, Mail, Phone, Instagram, Linkedin, Twitter, Globe, MapPin, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LinkType } from '@/lib/types';
import { supabase } from '@/lib/supabase/client';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface PublicProfileProps {
    profile: any; // Using any for now
}

export default function PublicProfileView({ profile }: PublicProfileProps) {
    const router = useRouter();
    const [viewerId, setViewerId] = useState<string | null>(null);
    const [isSaved, setIsSaved] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                setViewerId(session.user.id);
                // Check if already saved
                const saved = await api.getSavedStatus(session.user.id, profile.id);
                setIsSaved(saved);
            }
        };
        checkAuth();
    }, [profile.id]);

    const blocks = profile.content_blocks || [];
    const sortedBlocks = [...blocks].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

    const getIcon = (type: string) => {
        switch (type) {
            case 'phone': return Phone;
            case 'email': return Mail;
            case 'instagram': return Instagram;
            case 'linkedin': return Linkedin;
            case 'twitter': return Twitter;
            case 'website': return Globe;
            case 'address': return MapPin;
            default: return ExternalLink;
        }
    };

    const handleSaveContact = async () => {
        if (!viewerId) {
            // Guest Flow -> Redirect to Login/Signup
            // For MVP, letting them know they need an account
            if (confirm("You need a ContactInk account to save profiles. Sign up now?")) {
                router.push('/onboarding');
            }
            return;
        }

        if (isSaved) return; // Already saved

        try {
            setSaving(true);
            await api.saveContact(viewerId, profile.id);
            setIsSaved(true);
        } catch (error) {
            console.error('Error saving contact:', error);
            alert("Failed to save contact");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-white text-zinc-900 font-sans overflow-hidden relative">
            {/* Background Gradient */}
            <div className={cn(
                "fixed inset-0 pointer-events-none opacity-20 bg-gradient-to-b from-transparent to-black",
                profile.type === 'business' ? "bg-blue-900" :
                    profile.type === 'dating' ? "bg-pink-900" :
                        "bg-purple-900"
            )} />

            {/* Dynamic Header Background */}
            <div className={cn(
                "h-48 w-full bg-gradient-to-b opacity-80",
                profile.type === 'business' ? "from-blue-900 to-black" :
                    profile.type === 'dating' ? "from-pink-900 to-black" :
                        "from-purple-900 to-black"
            )} />

            <div className="px-6 -mt-20 relative z-10 flex flex-col items-center">
                {/* Avatar */}
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-32 h-32 rounded-3xl bg-white border-4 border-zinc-900 shadow-2xl flex items-center justify-center overflow-hidden"
                >
                    {profile.avatar_url ? (
                        <img src={profile.avatar_url} alt={profile.title} className="w-full h-full object-cover" />
                    ) : (
                        <User size={48} className="text-zinc-600" />
                    )}
                </motion.div>

                {/* Info */}
                <div className="text-center mt-6">
                    <h1 className="text-3xl font-black tracking-tight">{profile.title}</h1>
                    <p className="text-zinc-400 mt-2 font-medium">{profile.bio}</p>
                </div>

                {/* Main Action: Save Contact */}
                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSaveContact}
                    disabled={isSaved || saving}
                    className={cn(
                        "w-full max-w-sm mt-8 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg transition-all",
                        isSaved
                            ? "bg-green-500 text-zinc-900 cursor-default"
                            : "bg-white text-black hover:bg-zinc-100"
                    )}
                >
                    {saving ? (
                        <Loader2 className="animate-spin" size={20} />
                    ) : isSaved ? (
                        <>
                            <Check size={20} />
                            Saved to Network
                        </>
                    ) : (
                        <>
                            <Download size={20} />
                            Save Contact
                        </>
                    )}
                </motion.button>

                {/* Links / Blocks */}
                <div className="w-full max-w-sm mt-8 space-y-3 pb-20">
                    {sortedBlocks.map((block: any, idx: number) => {
                        const Icon = getIcon(block.type);
                        return (
                            <motion.a
                                key={block.id}
                                href={block.value.startsWith('http') || block.type === 'email' ? block.value : `https://${block.value}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="block w-full bg-white/50 backdrop-blur-sm border border-zinc-200 p-4 rounded-xl flex items-center justify-between hover:bg-zinc-100/80 transition-all active:scale-[0.98]"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-white/70 flex items-center justify-center text-zinc-400">
                                        <Icon size={18} />
                                    </div>
                                    <div className="text-left">
                                        <p className="font-semibold text-sm">{block.label}</p>
                                        <p className="text-xs text-zinc-500 truncate max-w-[200px]">{block.value}</p>
                                    </div>
                                </div>
                                <Share2 size={16} className="text-zinc-600" />
                            </motion.a>
                        )
                    })}
                </div>

                {/* Footer */}
                <div className="pb-8 text-center">
                    <p className="text-xs text-zinc-600 font-medium">Powered by <span className="text-zinc-400">ContactInk</span></p>
                </div>
            </div>
        </div>
    );
}
