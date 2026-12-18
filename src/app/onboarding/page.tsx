'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import AuthForm from '@/components/auth/AuthForm';
import UseCaseSelector from '@/components/onboarding/UseCaseSelector';
import IdentitySetup from '@/components/onboarding/IdentitySetup';
import { LinkType, ProfileSetupData } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { api } from '@/lib/api';
import { isDemoMode, getDemoUser, saveDemoProfiles } from '@/lib/demo-auth';

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState(0); // 0=Auth, 1=UseCase, 2=Identity, 3=SafeSync
    const [loading, setLoading] = useState(true);
    const [profiles, setProfiles] = useState<ProfileSetupData[]>([]);
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        // Initial Session Check
        const getSession = async () => {

            if (isDemoMode) {

                const demoUser = getDemoUser();

                if (demoUser) { setUserId(demoUser.id); setStep(1); }

                setLoading(false);

                return;

            }

            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                setUserId(session.user.id);
                setStep(1);
            }
            setLoading(false);
        };
        getSession();

        if (isDemoMode) return;

        // Listen for Auth Changes (Sign In, Sign Out, Token Refresh)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session) {
                setUserId(session.user.id);
                // If we are on Auth step (0), move to Step 1
                setStep((currentStep) => currentStep === 0 ? 1 : currentStep);
            } else {
                setUserId(null);
                setStep(0); // Go back to Auth if logged out
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleAuthSuccess = () => {
        // Managed by onAuthStateChange now, but we can verify
        setStep(1);
    };

    const handleUseCaseNext = () => {
        if (profiles.length === 0) return; // Should probably show an error or disable button
        setStep(2);
    };

    const handleIdentityNext = async (updatedProfiles: ProfileSetupData[]) => {

        if (isDemoMode) {

            saveDemoProfiles(updatedProfiles.map((p, i) => ({

                id: 'demo-profile-' + i, type: p.type, title: p.title,

                slug: (p.title || p.type).toLowerCase().replace(/[^a-z0-9]+/g, '-'),

                bio: p.description, blocks: p.blocks || [],

            })));

            router.push('/dashboard');

            return;

        }

        let currentUserId = userId;

        if (!currentUserId) {
            console.log('UserID state is null, checking session...');
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                currentUserId = session.user.id;
                setUserId(session.user.id);
            } else {
                alert("Please reload the page to sign in again.");
                return;
            }
        }

        try {
            setLoading(true);

            // Update local state first to reflect changes if we fail
            setProfiles(updatedProfiles);

            // Save all profiles to Supabase
            for (const p of updatedProfiles) {
                // 1. Create Profile
                // Check if we should use the type or title for the slug foundation
                const slugBase = p.title || p.type;
                const profile = await api.createProfile({
                    userId: currentUserId,
                    type: p.type,
                    title: p.title,
                    slug: `${slugBase.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.floor(Math.random() * 10000)}`,
                    bio: p.description,
                });

                if (profile && p.blocks) {
                    // 2. Create Content Blocks
                    for (const block of p.blocks) {
                        // Ensure block value is not empty before creating
                        if (block.value && block.value.trim() !== '') {
                            await api.createBlock({
                                profileId: profile.id,
                                type: block.type as any, // 'text' | 'link' etc.
                                label: block.label,
                                value: block.value,
                            });
                        }
                    }
                }
            }

            setLoading(false);
            // setStep(3); // SKIP SAFE SYNC FOR NOW
            router.push('/dashboard');
        } catch (error: any) {
            console.error('Error saving profiles:', error);
            alert(`Error saving profiles: ${error.message || 'Unknown error'}`);
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center text-zinc-900">
                <Loader2 className="animate-spin text-zinc-500" size={32} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white text-white selection:bg-blue-500/30 font-sans">
            <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-black to-black -z-10" />

            <div className="pt-20 pb-12">
                {step === 0 && (
                    <AuthForm onSuccess={handleAuthSuccess} />
                )}
                {step === 1 && (
                    <UseCaseSelector
                        profiles={profiles}
                        onProfilesChange={setProfiles}
                        onNext={handleUseCaseNext}
                    />
                )}
                {step === 2 && (
                    <IdentitySetup
                        initialProfiles={profiles}
                        onBack={() => setStep(1)}
                        onNext={handleIdentityNext}
                    />
                )}
            </div>
        </div>
    );
}
