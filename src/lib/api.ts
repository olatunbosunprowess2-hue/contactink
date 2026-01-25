import { supabase } from '@/lib/supabase/client';
import { LinkType, BlockType, BlockPrivacy } from '@/lib/types';

export interface CreateProfileData {
    userId: string;
    type: LinkType;
    title: string;
    slug: string;
    bio?: string;
    themeColor?: string;
}

export interface CreateBlockData {
    profileId: string;
    type: BlockType;
    label: string;
    value: string;
    privacy?: BlockPrivacy;
}

export const api = {
    // Create a new Contact Profile
    createProfile: async (data: CreateProfileData) => {
        const { data: profile, error } = await supabase
            .from('contact_profiles')
            .insert({
                user_id: data.userId,
                type: data.type,
                title: data.title,
                slug: data.slug,
                bio: data.bio,
                theme_color: data.themeColor,
                is_active: true
            })
            .select()
            .single();

        if (error) throw error;
        return profile;
    },

    // Create a generic content block
    createBlock: async (data: CreateBlockData) => {
        const { data: block, error } = await supabase
            .from('content_blocks')
            .insert({
                profile_id: data.profileId,
                type: data.type,
                label: data.label,
                value: data.value,
                is_visible: true,
                // If the schema has a 'privacy' column or similar, map it here.
                // Our schema had just 'is_visible' and RLS, but types.ts has BlockPrivacy.
                // Assuming schema matches or we adapt. Schema.sql had 'is_visible'.
            })
            .select()
            .single();

        if (error) throw error;
        return block;
    },

    // Get all user profiles
    getUserProfiles: async (userId: string) => {
        const { data, error } = await supabase
            .from('contact_profiles')
            .select('*, content_blocks(*)')
            .eq('user_id', userId);

        if (error) throw error;
        return data;
    },

    // Delete a profile
    deleteProfile: async (profileId: string) => {
        const { error } = await supabase
            .from('contact_profiles')
            .delete()
            .eq('id', profileId);

        if (error) throw error;
    },

    // Public: Get profile by slug
    getProfileBySlug: async (slug: string) => {
        console.log('API: getProfileBySlug fetching:', slug);
        console.log('API (Env Check):', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Defined' : 'Missing');

        const { data, error } = await supabase
            .from('contact_profiles')
            .select('*, content_blocks(*)')
            .eq('slug', slug)
            .eq('is_active', true)
            .single();

        if (error) {
            console.error('API: getProfileBySlug error details:', {
                message: error.message,
                code: error.code,
                details: error.details,
                hint: error.hint
            });
        }
        // Return both so we can debug
        return { data, error };
    },

    // Save a contact to My Network
    saveContact: async (userId: string, profileId: string) => {
        // First check if already saved to avoid unique constraint error
        const { data: existing } = await supabase
            .from('saved_contacts')
            .select('id')
            .eq('user_id', userId)
            .eq('saved_profile_id', profileId)
            .single();

        if (existing) return existing; // Already saved

        const { data, error } = await supabase
            .from('saved_contacts')
            .insert({
                user_id: userId,
                saved_profile_id: profileId,
                // Add dummy notes for now
                notes: 'Saved via Web',
                tags: []
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    // Check if a profile is already saved by the user
    getSavedStatus: async (userId: string, profileId: string) => {
        const { data, error } = await supabase
            .from('saved_contacts')
            .select('id')
            .eq('user_id', userId)
            .eq('saved_profile_id', profileId)
            .single();

        return !!data;
    }
};
