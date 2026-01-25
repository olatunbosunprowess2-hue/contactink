'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    User, Mail, Phone, Globe, MapPin, ExternalLink, Bookmark, Check,
    ArrowLeft, Sparkles, Link2, Instagram, Twitter, Youtube, Linkedin
} from 'lucide-react';
import { useAppStore } from '@/lib/StoreProvider';
import { PrivyLink, Block } from '@/lib/types';

export default function PublicProfilePage() {
    const params = useParams();
    const router = useRouter();
    const profileId = params.id as string;

    const { links, profile, onboardingComplete, saveToDirectory, savedDirectory, isLoaded } = useAppStore();
    const [targetLink, setTargetLink] = React.useState<PrivyLink | null>(null);
    const [saved, setSaved] = React.useState(false);
    const [showSavePrompt, setShowSavePrompt] = React.useState(false);

    // Find the profile by ID
    React.useEffect(() => {
        if (!profileId) return;
        const found = links.find(l => l.id === profileId);
        if (found) {
            setTargetLink(found);
            const alreadySaved = savedDirectory?.some(s => s.spaceId === found.id);
            if (alreadySaved) setSaved(true);
        }
    }, [profileId, links, savedDirectory]);

    // Show save prompt after 3 seconds
    React.useEffect(() => {
        if (targetLink && !saved) {
            const timer = setTimeout(() => setShowSavePrompt(true), 3000);
            return () => clearTimeout(timer);
        }
    }, [targetLink, saved]);

    const handleSaveProfile = () => {
        if (!targetLink) return;

        if (!onboardingComplete) {
            sessionStorage.setItem('pendingSaveProfileId', targetLink.id);
            router.push('/onboarding');
            return;
        }

        // Save full profile data for offline viewing like a phone contact
        saveToDirectory({
            spaceId: targetLink.id,
            ownerName: targetLink.title,
            proxyId: targetLink.proxyId,
            notes: '',
            // Extended profile data
            profilePhoto: targetLink.profilePhoto,
            bio: targetLink.bio,
            type: targetLink.type,
            blocks: targetLink.blocks.filter(b => b.value && !b.isHidden),
            template: targetLink.template,
            themeColor: targetLink.themeColor,
        });
        setSaved(true);
        setShowSavePrompt(false);
    };

    const renderBlockValue = (block: Block) => {
        const value = block.value;
        if (!value) return null;

        let icon = <Link2 size={16} />;
        if (block.type === 'email') icon = <Mail size={16} />;
        else if (block.type === 'call' || block.type === 'whatsapp') icon = <Phone size={16} />;
        else if (block.type === 'address') icon = <MapPin size={16} />;
        else if (block.label?.toLowerCase().includes('instagram')) icon = <Instagram size={16} />;
        else if (block.label?.toLowerCase().includes('twitter')) icon = <Twitter size={16} />;
        else if (block.label?.toLowerCase().includes('youtube')) icon = <Youtube size={16} />;
        else if (block.label?.toLowerCase().includes('linkedin')) icon = <Linkedin size={16} />;
        else if (block.type === 'url') icon = <Globe size={16} />;

        let href = value;
        if (block.type === 'email') href = `mailto:${value}`;
        else if (block.type === 'call') href = `tel:${value}`;
        else if (block.type === 'whatsapp') href = `https://wa.me/${value.replace(/\D/g, '')}`;
        else if (!value.startsWith('http')) href = `https://${value}`;

        return (
            <a
                href={href}
                target={block.type === 'email' || block.type === 'call' ? undefined : '_blank'}
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 bg-white border border-slate-200 rounded-xl hover:border-slate-300 hover:shadow-sm transition-all group"
            >
                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 group-hover:bg-slate-200 transition-colors">
                    {icon}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-500 font-medium">{block.label || block.type}</p>
                    <p className="text-sm text-slate-900 truncate">{value}</p>
                </div>
                <ExternalLink size={14} className="text-slate-400 group-hover:text-slate-600 transition-colors" />
            </a>
        );
    };

    if (!isLoaded) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-slate-200 border-t-slate-900 rounded-full animate-spin" />
            </div>
        );
    }

    if (!targetLink) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
                <User size={48} className="text-slate-300 mb-4" />
                <h1 className="text-xl font-semibold text-slate-900 mb-2">Profile Not Found</h1>
                <p className="text-slate-500 text-sm text-center mb-6">
                    This profile may have been removed or the link is invalid.
                </p>
                <button
                    onClick={() => router.push('/')}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
                >
                    <ArrowLeft size={16} />
                    Go Home
                </button>
            </div>
        );
    }

    const visibleBlocks = targetLink.blocks.filter(b => b.value && !b.isHidden);
    // Check if profile has a 3D card (has a template set)
    const has3DCard = targetLink.template && targetLink.template !== 'minimal';

    return (
        <main className="min-h-screen bg-slate-50">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
                <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
                    <button
                        onClick={() => router.back()}
                        className="p-2 -ml-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    {!saved && (
                        <button
                            onClick={handleSaveProfile}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors"
                        >
                            <Bookmark size={14} />
                            Save Contact
                        </button>
                    )}
                    {saved && (
                        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium">
                            <Check size={14} />
                            Saved
                        </span>
                    )}
                </div>
            </header>

            <div className="max-w-lg mx-auto px-4 py-8">
                {/* Profile Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-slate-200 rounded-2xl p-6 mb-6 text-center"
                >
                    <div className="w-24 h-24 mx-auto rounded-full bg-slate-100 flex items-center justify-center mb-4 overflow-hidden">
                        {targetLink.profilePhoto ? (
                            <img src={targetLink.profilePhoto} alt="" className="w-full h-full object-cover" />
                        ) : (
                            <User size={40} className="text-slate-400" />
                        )}
                    </div>

                    <h1 className="text-xl font-semibold text-slate-900 mb-1">{targetLink.title}</h1>
                    {targetLink.bio && (
                        <p className="text-sm text-slate-600 mb-3">{targetLink.bio}</p>
                    )}
                    <p className="text-xs text-slate-400 capitalize">{targetLink.type} Profile</p>

                    {/* 3D Card Button - Show for ANY profile that has a card */}
                    {has3DCard && (
                        <button
                            onClick={() => router.push(`/studio/${targetLink.id}`)}
                            className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full text-sm font-medium hover:opacity-90 transition-opacity shadow-lg"
                        >
                            <Sparkles size={16} />
                            View 3D Business Card
                        </button>
                    )}
                </motion.div>

                {/* Contact Info Blocks */}
                {visibleBlocks.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="space-y-3"
                    >
                        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Contact Info</h2>
                        {visibleBlocks.map(block => (
                            <div key={block.id}>{renderBlockValue(block)}</div>
                        ))}
                    </motion.div>
                )}

                {visibleBlocks.length === 0 && (
                    <div className="text-center py-12 text-slate-400">
                        <p className="text-sm">No contact information added yet.</p>
                    </div>
                )}
            </div>

            {/* Save Prompt */}
            {showSavePrompt && !saved && (
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="fixed bottom-6 left-4 right-4 max-w-lg mx-auto"
                >
                    <div className="bg-slate-900 text-white rounded-xl p-4 shadow-xl flex items-center gap-3">
                        <div className="flex-1">
                            <p className="font-medium text-sm">Save this contact?</p>
                            <p className="text-xs text-slate-400">Store their info so you can reach them anytime.</p>
                        </div>
                        <button
                            onClick={handleSaveProfile}
                            className="px-4 py-2 bg-white text-slate-900 rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors"
                        >
                            Save
                        </button>
                        <button
                            onClick={() => setShowSavePrompt(false)}
                            className="p-2 text-slate-400 hover:text-white transition-colors"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M18 6L6 18M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </motion.div>
            )}
        </main>
    );
}
