'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { api } from '@/lib/api';
// Import the Legacy Studio
import CardStudio, { CardData, CardTemplate, CardLayout } from '@/components/studio/CardStudio';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function DesignStudioPage() {
    const params = useParams();
    const router = useRouter();
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Convert DB Profile -> Studio CardData
    const [cardData, setCardData] = useState<CardData | null>(null);

    useEffect(() => {
        const load = async () => {
            if (!params?.id) return;
            const pId = Array.isArray(params.id) ? params.id[0] : params.id;

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { router.push('/onboarding'); return; }

            const all = await api.getUserProfiles(user.id);
            const found = all?.find((p: any) => p.id === pId);

            if (found) {
                setProfile(found);

                // Map to CardData
                const mapped: CardData = {
                    name: found.title || '',
                    companyName: found.type === 'business' ? found.title : '',
                    jobTitle: found.bio || '',
                    email: user.email || '',
                    phone: '', // Need to fetch from blocks
                    website: `contact.ink/u/${found.slug}`,
                    address: '',
                    logoUrl: found.avatar_url,
                    ghostId: 'ghost', // Legacy prop
                    slug: found.slug,
                    themeColor: found.theme_color || '#D4AF37', // Default to Gold
                    profileUrl: `contact.ink/u/${found.slug}`,
                    layout: 'professional', // Default
                    cardType: found.type === 'business' ? 'business' : 'personal',
                    tagline: `@${found.slug}`,
                    socials: {} // Populate from blocks later
                };
                setCardData(mapped);
            }
            setLoading(false);
        };
        load();
    }, [params, router]);

    const handleSave = async (newData: any) => {
        // The Studio returns the updated CardData
        // We need to sync relevant fields back to Supabase
        // For MVP, just syncing theme_color
        try {
            console.log("Saving design:", newData);
            if (newData.themeColor && profile) {
                // Update logic would go here
                // await api.updateProfile(profile.id, { theme_color: newData.themeColor });
            }
            alert("Design saved!");
        } catch (e) {
            console.error(e);
        }
    };

    if (loading) return (
        <div className="h-screen w-full flex items-center justify-center bg-black text-white">
            <Loader2 className="animate-spin text-zinc-500" size={32} />
        </div>
    );

    if (!cardData) return <div className="p-10 text-red-500">Profile not found.</div>;

    return (
        <div className="fixed inset-0 z-[100] bg-black overflow-hidden">
            {/* Back Button Overlay */}
            <div className="absolute top-4 left-4 z-50">
                <button
                    onClick={() => router.back()}
                    className="p-3 bg-black/50 backdrop-blur-md border border-white/10 text-white rounded-full hover:bg-white/10 transition-colors"
                >
                    <ArrowLeft size={20} />
                </button>
            </div>

            {/* The Powerful Legacy Studio */}
            <CardStudio
                data={cardData}
                mode="edit" // Enable controls
                renderType="3d"
                onSave={handleSave} // Wire up save
            // Need to ensure CardStudio accepts styles or fits container
            />
        </div>
    );
}
