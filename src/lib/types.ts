// Core Data Types for ContactInk (Product Bible v2.0)
// Basic types used across the app
export interface ProfileSetupData {
    id: string; // Temporary ID for UI
    type: LinkType;
    title: string;
    description?: string; // For bio
    blocks?: { label: string; value: string; type: string }[];
}

export type LinkType = 'personal' | 'business' | 'education' | 'creator' | 'other' | 'dating' | 'social' | 'music' | 'gamer' | 'developer';
export type VisibilityStatus = 'public' | 'approval_required';
export type CardTemplate = 'minimal' | 'luxury_gold' | 'matte_black' | 'holographic' | 'silver' | 'centurion' | 'eco_green' | 'geometric_blue' | 'silk' | 'regal' | 'zen_red' | 'golden_tree' | 'modern_orange' | 'gold_wave' | 'neon_forest' | 'azure_shift' | 'crimson_wave' | 'obsidian_gold' | 'royal_purple' | 'iron_shield' | 'teal_gold' | 'glass_shield' | 'vintage_gold' | 'carbon_red' | 'teal_hex';
export type CardLayout = 'professional' | 'creative' | 'minimal' | 'heritage' | 'executive' | 'maven' | 'zuckerberg' | 'jobs' | 'gates' | 'zuckerberg_exact' | 'disney' | 'page' | 'einstein' | 'personal' | 'creator';
export type BlockType = 'url' | 'call' | 'sms' | 'whatsapp' | 'payment' | 'email' | 'address' | 'social' | 'text' | 'custom' | 'facebook';
export type BlockPrivacy = 'global' | 'vaulted';
export type AccessStatus = 'pending' | 'approved' | 'denied';

export interface Block {
    id: string;
    type: BlockType;
    label: string;
    value: string;
    icon?: string;           // Optional emoji or icon code for custom blocks
    actionUrl?: string;      // Optional: custom action URL (for maps, etc.)
    privacy: BlockPrivacy;
    isHidden: boolean;       // Temporarily hide block without deleting
}

export interface AccessRequest {
    id: string;
    requesterId: string;
    requesterName: string;
    spaceId: string;
    status: AccessStatus;
    createdAt: string;
}

export interface PrivyLink {
    id: string;
    type: LinkType;
    title: string;
    slug: string;
    bio: string; // Short bio/description (max 400 chars)
    // Identity Types
    phoneNumber: string | null;  // E.164 format for real number spaces
    proxyId: string;             // Ghost ID (6-char alphanumeric)
    ghostId: string;             // Display format with hash
    // Privacy
    visibility: VisibilityStatus;
    isActive: boolean;
    fallbackLinkId: string | null;
    // Business Hours
    businessHoursStart: string | null; // "09:00"
    businessHoursEnd: string | null;   // "17:00"
    // Customization
    themeColor: string;          // Hex color for this identity
    template?: CardTemplate;     // 3D Card Template
    layout?: CardLayout;         // Card Layout Logic
    profilePhoto: string | null; // Base64 or URL
    // Analytics
    viewCount: number;
    // Archive
    archivedAt: string | null;
    // Content
    blocks: Block[];
    createdAt: string;
}

export interface UserProfile {
    id: string;
    displayName: string;
    phoneNumber: string;         // User's verified phone
    useCases: LinkType[];
    panicMode: boolean;          // Global Kill Switch
    searchByNumberEnabled: boolean; // Discoverable by phone
    defaultSearchIdentityId: string | null; // Profile shown to strangers
    trustedContactHashes: string[];
    createdAt: string;
}

export interface SavedProfile {
    spaceId: string;
    ownerName: string;
    proxyId: string;
    notes: string;
    savedAt: string;
    lastSyncedAt: string;
    // Extended profile data for offline viewing (like a phone contact)
    profilePhoto?: string | null;
    bio?: string;
    type?: LinkType;
    blocks?: Block[];
    template?: CardTemplate;
    themeColor?: string;
}

// Identity Template
export interface IdentityTemplate {
    id: string;
    name: string;
    description: string;
    emoji: string;
    themeColor: string;
    type: LinkType;
    blocks: Omit<Block, 'id'>[];
}

export interface AppState {
    profile: UserProfile | null;
    links: PrivyLink[];
    accessRequests: AccessRequest[];
    savedDirectory: SavedProfile[];
    onboardingComplete: boolean;
}

export const DEFAULT_STATE: AppState = {
    profile: null,
    links: [],
    accessRequests: [],
    savedDirectory: [],
    onboardingComplete: false,
};

// Helper: Generate 6-char alphanumeric proxy ID (729 million possible)
const PROXY_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz'; // 30 safe chars, no confusing 0/O/1/l/i
export function generateProxyId(): string {
    let id = '';
    for (let i = 0; i < 6; i++) {
        id += PROXY_ALPHABET[Math.floor(Math.random() * PROXY_ALPHABET.length)];
    }
    return id;
}

// Helper: Check if within business hours
export function isWithinBusinessHours(start: string | null, end: string | null): boolean {
    if (!start || !end) return true; // No hours set = always available
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
}

// Helper: Get space status
export function getSpaceStatus(space: PrivyLink, panicMode: boolean): 'live' | 'time_locked' | 'off' | 'archived' {
    if (space.archivedAt) return 'archived';
    if (panicMode || !space.isActive) return 'off';
    if (!isWithinBusinessHours(space.businessHoursStart, space.businessHoursEnd)) return 'time_locked';
    return 'live';
}

// Pre-built Templates
export const IDENTITY_TEMPLATES: IdentityTemplate[] = [
    {
        id: 'personal',
        name: 'Personal',
        description: 'Friends and family',
        emoji: '🏠',
        themeColor: '#8b5cf6',
        type: 'personal',
        blocks: [
            { type: 'call', label: 'Call Me', value: '', privacy: 'global', isHidden: false },
            { type: 'sms', label: 'Text Me', value: '', privacy: 'global', isHidden: false },
            { type: 'address', label: 'Home', value: '', privacy: 'vaulted', isHidden: false },
        ]
    },
    {
        id: 'professional',
        name: 'Professional',
        description: 'Corporate and business networking',
        emoji: '👔',
        themeColor: '#10b981',
        type: 'education',
        blocks: [
            { type: 'social', label: 'LinkedIn', value: '', privacy: 'global', isHidden: false },
            { type: 'email', label: 'Work Email', value: '', privacy: 'global', isHidden: false },
            { type: 'call', label: 'Office Phone', value: '', privacy: 'vaulted', isHidden: false },
            { type: 'url', label: 'Schedule Meeting', value: '', privacy: 'global', isHidden: false },
        ]
    },
    {
        id: 'creator',
        name: 'Content Creator',
        description: 'For influencers and artists',
        emoji: '🎬',
        themeColor: '#ec4899',
        type: 'creator',
        blocks: [
            { type: 'social', label: 'YouTube', value: '', privacy: 'global', isHidden: false },
            { type: 'social', label: 'Instagram', value: '', privacy: 'global', isHidden: false },
            { type: 'social', label: 'TikTok', value: '', privacy: 'global', isHidden: false },
            { type: 'url', label: 'Merch Store', value: '', privacy: 'global', isHidden: false },
        ]
    },
    {
        id: 'freelancer',
        name: 'Freelancer',
        description: 'Perfect for independent professionals',
        emoji: '💼',
        themeColor: '#3b82f6',
        type: 'education',
        blocks: [
            { type: 'url', label: 'Portfolio', value: '', privacy: 'global', isHidden: false },
            { type: 'email', label: 'Work Email', value: '', privacy: 'global', isHidden: false },
            { type: 'url', label: 'Book a Call', value: '', privacy: 'global', isHidden: false },
            { type: 'payment', label: 'Pay Invoice', value: '', privacy: 'global', isHidden: false },
        ]
    },
    {
        id: 'seller',
        name: 'Online Seller',
        description: 'For marketplace and e-commerce',
        emoji: '🛒',
        themeColor: '#f97316',
        type: 'other',
        blocks: [
            { type: 'url', label: 'Shop', value: '', privacy: 'global', isHidden: false },
            { type: 'whatsapp', label: 'WhatsApp', value: '', privacy: 'global', isHidden: false },
            { type: 'address', label: 'Pickup Location', value: '', privacy: 'vaulted', isHidden: false },
            { type: 'payment', label: 'Payment', value: '', privacy: 'global', isHidden: false },
        ]
    },
];
