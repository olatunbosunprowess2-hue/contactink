'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, Share2, Sparkles } from 'lucide-react';
import { useAppStore } from '@/lib/StoreProvider';
import dynamic from 'next/dynamic';
import type { CardTemplate, CardData, CardLayout } from '@/components/studio/CardStudio';

// Dynamic import to avoid SSR issues with Three.js
const CardStudio = dynamic(
    () => import('@/components/studio/CardStudio'),
    {
        ssr: false,
        loading: () => (
            <div className="w-full h-[500px] bg-gray-100 rounded-2xl flex items-center justify-center">
                <div className="animate-pulse text-gray-400">Loading 3D Studio...</div>
            </div>
        )
    }
);

export default function StudioPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;
    const { links, isLoaded, updateLink } = useAppStore();

    const [template, setTemplate] = React.useState<CardTemplate>('luxury_gold');

    // Find the identity
    const identity = React.useMemo(() => {
        if (!isLoaded) return null;
        return links.find(l => l.id === id);
    }, [id, links, isLoaded]);

    // Extract socials from blocks
    const socials = React.useMemo(() => {
        const s: CardData['socials'] = {};
        if (!identity) return s;

        identity.blocks.forEach(b => {
            const val = b.value.toLowerCase();
            const lbl = b.label.toLowerCase();
            const type = b.type;

            if (type === 'social' || type === 'url' || type === 'whatsapp' || type === 'facebook') {
                if (val.includes('instagram.com') || lbl.includes('instagram')) s.instagram = b.value;
                else if (val.includes('linkedin.com') || lbl.includes('linkedin')) s.linkedin = b.value;
                else if (val.includes('twitter.com') || val.includes('x.com') || lbl.includes('twitter')) s.twitter = b.value;
                else if (val.includes('facebook') || lbl.includes('facebook') || type === 'facebook') s.facebook = b.value;
                else if (val.includes('snapchat.com') || lbl.includes('snapchat')) s.snapchat = b.value;
                else if (type === 'whatsapp' || lbl.includes('whatsapp')) s.whatsapp = b.value;
            }
        });
        return s;
    }, [identity]);

    // Sync local state when identity loads
    React.useEffect(() => {
        if (identity?.template) {
            setTemplate(identity.template);
        }
    }, [identity?.template]);

    // Guard: Allow personal, business, and creator cards
    React.useEffect(() => {
        if (isLoaded && identity && !['personal', 'business', 'creator'].includes(identity.type)) {
            router.replace('/dashboard');
        }
    }, [isLoaded, identity, router]);

    // Handle updates
    const handleTemplateChange = (t: CardTemplate) => {
        setTemplate(t);
        if (identity) {
            updateLink(identity.id, { template: t });
        }
    };

    const handleLayoutChange = (l: CardLayout) => {
        if (identity) {
            updateLink(identity.id, { layout: l });
        }
    };

    // Loading state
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

    // Not found
    if (!identity) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-6 p-8">
                <h1 className="text-2xl font-bold text-gray-900">Identity Not Found</h1>
                <p className="text-gray-500">This identity doesn't exist.</p>
                <button
                    onClick={() => router.push('/dashboard')}
                    className="px-6 py-3 bg-blue-500 text-white rounded-xl font-bold"
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    // Prepare card data
    const cardData: CardData = {
        name: identity.title,
        companyName: 'Numberink Inc.',
        jobTitle: identity.type === 'personal' ? 'Personal' :
            identity.type === 'education' ? 'Professional' : 'Creator',
        cardType: identity.type === 'personal' ? 'personal' : identity.type === 'creator' ? 'creator' : 'business',
        email: 'hello@numberink.app',
        phone: '+1 (555) 000-0000',
        website: 'www.numberink.app',
        ghostId: identity.ghostId,
        slug: identity.slug,
        themeColor: identity.themeColor || '#3b82f6',
        profileUrl: `https://numberink.app/${identity.slug}`,
        layout: identity.layout || 'professional',
        socials
    };

    // Handle Save
    const handleSave = (data: CardData) => {
        if (!identity) return;

        // 1. Update Top-Level Fields
        const updates: any = {
            title: data.name,
            template: template, // Use local template state
            themeColor: data.themeColor,
            layout: data.layout
        };

        // 2. Map 'Job Title' to 'bio' for Personal cards (or just store it on the link if we add a field later)
        // For now, let's store it in bio as a fallback or if relevant
        if (data.jobTitle) {
            updates.bio = data.jobTitle;
        }

        // 3. Update Blocks (Phone, Email, Website, Socials)
        const newBlocks = identity.blocks.map(b => {
            // Phone
            if (b.type === 'call') return { ...b, value: data.phone || '' };
            // Email
            if (b.type === 'email') return { ...b, value: data.email || '' };
            // Website (Generic)
            if (b.type === 'url' && (b.label.toLowerCase().includes('website') || b.label === 'Portfolio')) return { ...b, value: data.website || '' };

            // Socials
            const val = b.value.toLowerCase();
            const type = b.type;

            if (type === 'social' || type === 'url' || type === 'whatsapp' || type === 'facebook') {
                if (val.includes('instagram.com') || b.label.toLowerCase().includes('instagram')) return { ...b, value: data.socials?.instagram || b.value };
                if (val.includes('linkedin.com') || b.label.toLowerCase().includes('linkedin')) return { ...b, value: data.socials?.linkedin || b.value };
                if (val.includes('twitter.com') || val.includes('x.com') || b.label.toLowerCase().includes('twitter')) return { ...b, value: data.socials?.twitter || b.value };
                if (val.includes('facebook') || b.label.toLowerCase().includes('facebook') || type === 'facebook') return { ...b, value: data.socials?.facebook || b.value };
                if (val.includes('snapchat.com') || b.label.toLowerCase().includes('snapchat')) return { ...b, value: data.socials?.snapchat || b.value };
                if (type === 'whatsapp' || b.label.toLowerCase().includes('whatsapp')) return { ...b, value: data.socials?.whatsapp || b.value };
            }

            return b;
        });

        updates.blocks = newBlocks;

        // 4. Persist
        updateLink(identity.id, updates);

        // 5. Feedback
        alert('Design Saved!');
    };

    return (
        <main className="h-screen w-full bg-slate-50 flex flex-col overflow-hidden">
            {/* Header */}
            <header className="h-16 flex-none bg-white/80 backdrop-blur-xl border-b border-gray-200 z-50">
                <div className="w-full h-full px-6 flex items-center justify-between">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                    >
                        <ArrowLeft size={20} />
                        <span className="font-medium">Back</span>
                    </button>

                    <div className="flex items-center gap-2">
                        <Sparkles size={20} className="text-purple-500" />
                        <h1 className="font-bold text-gray-900">Numberink Studio</h1>
                    </div>

                    <div className="w-20" /> {/* Spacer */}
                </div>
            </header>

            {/* Full Screen Workbench Area */}
            <div className="flex-1 w-full relative overflow-hidden bg-slate-950">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="w-full h-full"
                >
                    <CardStudio
                        data={cardData}
                        template={template}
                        onTemplateChange={handleTemplateChange}
                        onLayoutChange={handleLayoutChange}
                        onSave={handleSave}
                    />
                </motion.div>
            </div>
        </main>
    );
}

// Helper to keep internal template state sync


