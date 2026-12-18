'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    AppState, DEFAULT_STATE, PrivyLink, UserProfile, Block, LinkType,
    AccessRequest, SavedProfile, generateProxyId, BlockPrivacy, IdentityTemplate, IDENTITY_TEMPLATES
} from './types';

const STORAGE_KEY = 'numberink_data_v2';

function loadState(): AppState {
    if (typeof window === 'undefined') return DEFAULT_STATE;
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : DEFAULT_STATE;
    } catch {
        return DEFAULT_STATE;
    }
}

function saveState(state: AppState) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function generateId(): string {
    return Math.random().toString(36).substr(2, 9);
}

export function useStore() {
    const [state, setState] = useState<AppState>(DEFAULT_STATE);
    const [isLoaded, setIsLoaded] = useState(false);
    const [isOnline, setIsOnline] = useState(true);

    // Load state on mount + track online status
    useEffect(() => {
        setState(loadState());
        setIsLoaded(true);
        setIsOnline(navigator.onLine);

        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    // Persist state on every change
    useEffect(() => {
        if (isLoaded) {
            saveState(state);
        }
    }, [state, isLoaded]);

    // --- Profile Actions ---
    const createProfile = useCallback((displayName: string, phoneNumber: string, useCases: LinkType[]) => {
        const profile: UserProfile = {
            id: generateId(),
            displayName,
            phoneNumber,
            useCases,
            panicMode: false,
            searchByNumberEnabled: true,
            defaultSearchIdentityId: null,
            trustedContactHashes: [],
            createdAt: new Date().toISOString(),
        };
        setState(prev => ({ ...prev, profile, onboardingComplete: true }));
        return profile;
    }, []);

    const togglePanicMode = useCallback(() => {
        setState(prev => ({
            ...prev,
            profile: prev.profile ? { ...prev.profile, panicMode: !prev.profile.panicMode } : null,
        }));
    }, []);


    const addTrustedContactHashes = useCallback((hashes: string[]) => {
        setState(prev => ({
            ...prev,
            profile: prev.profile ? {
                ...prev.profile,
                trustedContactHashes: [...new Set([...prev.profile.trustedContactHashes, ...hashes])],
            } : null,
        }));
    }, []);

    const updateProfile = useCallback((updates: Partial<UserProfile>) => {
        setState(prev => ({
            ...prev,
            profile: prev.profile ? { ...prev.profile, ...updates } : null,
        }));
    }, []);

    // --- Link/Space Actions ---
    const createLink = useCallback((type: LinkType, title: string, slug: string, phoneNumber?: string): PrivyLink => {
        const proxyId = generateProxyId();
        const typeColors: Record<LinkType, string> = {
            personal: '#3b82f6',
            business: '#059669',
            education: '#10b981',
            creator: '#ec4899',
            other: '#8b5cf6',
            dating: '#f43f5e',
            social: '#0ea5e9',
            music: '#8b5cf6',
            gamer: '#6366f1',
            developer: '#27272a',
        };

        // Pre-populated starter blocks based on profile type
        const starterBlocks: Record<LinkType, Block[]> = {
            personal: [
                { id: generateId(), type: 'call', label: 'Phone', value: '', privacy: 'global', isHidden: false },
                { id: generateId(), type: 'email', label: 'Email', value: '', privacy: 'global', isHidden: false },
                { id: generateId(), type: 'url', label: 'Website', value: '', privacy: 'global', isHidden: false },
            ],
            business: [
                { id: generateId(), type: 'call', label: 'Work Phone', value: '', privacy: 'global', isHidden: false },
                { id: generateId(), type: 'email', label: 'Work Email', value: '', privacy: 'global', isHidden: false },
                { id: generateId(), type: 'url', label: 'Company Website', value: '', privacy: 'global', isHidden: false },
                { id: generateId(), type: 'url', label: 'LinkedIn', value: '', privacy: 'global', isHidden: false },
            ],
            education: [
                { id: generateId(), type: 'email', label: 'School Email', value: '', privacy: 'global', isHidden: false },
                { id: generateId(), type: 'url', label: 'LinkedIn', value: '', privacy: 'global', isHidden: false },
                { id: generateId(), type: 'url', label: 'Portfolio', value: '', privacy: 'global', isHidden: false },
            ],
            creator: [
                { id: generateId(), type: 'social', label: 'Instagram', value: '', privacy: 'global', isHidden: false },
                { id: generateId(), type: 'social', label: 'TikTok', value: '', privacy: 'global', isHidden: false },
                { id: generateId(), type: 'url', label: 'YouTube', value: '', privacy: 'global', isHidden: false },
            ],
            other: [],
            dating: [
                { id: generateId(), type: 'social', label: 'Instagram', value: '', privacy: 'global', isHidden: false },
            ],
            social: [
                { id: generateId(), type: 'social', label: 'Instagram', value: '', privacy: 'global', isHidden: false },
                { id: generateId(), type: 'whatsapp', label: 'WhatsApp', value: '', privacy: 'global', isHidden: false },
            ],
            music: [
                { id: generateId(), type: 'url', label: 'Spotify', value: '', privacy: 'global', isHidden: false },
                { id: generateId(), type: 'url', label: 'SoundCloud', value: '', privacy: 'global', isHidden: false },
            ],
            gamer: [
                { id: generateId(), type: 'social', label: 'Discord', value: '', privacy: 'global', isHidden: false },
                { id: generateId(), type: 'text', label: 'Gamertag', value: '', privacy: 'global', isHidden: false },
            ],
            developer: [
                { id: generateId(), type: 'url', label: 'GitHub', value: '', privacy: 'global', isHidden: false },
                { id: generateId(), type: 'email', label: 'Email', value: '', privacy: 'global', isHidden: false },
            ],
        };

        const link: PrivyLink = {
            id: generateId(),
            type,
            title,
            slug,
            bio: '',
            phoneNumber: phoneNumber || null,
            proxyId,
            ghostId: `#${proxyId}`,
            visibility: 'public',
            isActive: true,
            fallbackLinkId: null,
            businessHoursStart: null,
            businessHoursEnd: null,
            themeColor: typeColors[type] || '#3b82f6',
            template: 'luxury_gold',
            layout: 'professional',
            profilePhoto: null,
            viewCount: 0,
            archivedAt: null,
            blocks: starterBlocks[type] || [],
            createdAt: new Date().toISOString(),
        };
        setState(prev => ({ ...prev, links: [...prev.links, link] }));
        return link;
    }, []);

    // Create from template
    const createFromTemplate = useCallback((template: IdentityTemplate, title: string, slug: string): PrivyLink => {
        const proxyId = generateProxyId();
        const link: PrivyLink = {
            id: generateId(),
            type: template.type,
            title,
            slug,
            bio: '',
            phoneNumber: null,
            proxyId,
            ghostId: `#${proxyId}`,
            visibility: 'public',
            isActive: true,
            fallbackLinkId: null,
            businessHoursStart: null,
            businessHoursEnd: null,
            themeColor: template.themeColor,
            profilePhoto: null,
            viewCount: 0,
            archivedAt: null,
            blocks: template.blocks.map(b => ({ ...b, id: generateId() })),
            createdAt: new Date().toISOString(),
        };
        setState(prev => ({ ...prev, links: [...prev.links, link] }));
        return link;
    }, []);

    const updateLink = useCallback((linkId: string, updates: Partial<PrivyLink>) => {
        setState(prev => ({
            ...prev,
            links: prev.links.map(l => l.id === linkId ? { ...l, ...updates } : l),
        }));
    }, []);

    const deleteLink = useCallback((linkId: string) => {
        setState(prev => ({
            ...prev,
            links: prev.links.filter(l => l.id !== linkId),
        }));
    }, []);


    // Archive/Restore
    const archiveLink = useCallback((linkId: string) => {
        setState(prev => ({
            ...prev,
            links: prev.links.map(l => l.id === linkId ? { ...l, archivedAt: new Date().toISOString() } : l),
        }));
    }, []);

    const restoreLink = useCallback((linkId: string) => {
        setState(prev => ({
            ...prev,
            links: prev.links.map(l => l.id === linkId ? { ...l, archivedAt: null } : l),
        }));
    }, []);

    // Merge identities: source → target, then delete source
    const mergeLinks = useCallback((sourceId: string, targetId: string) => {
        setState(prev => {
            const source = prev.links.find(l => l.id === sourceId);
            const target = prev.links.find(l => l.id === targetId);
            if (!source || !target) return prev;

            // Copy blocks from source to target (with new IDs)
            const mergedBlocks = [
                ...target.blocks,
                ...source.blocks.map(b => ({ ...b, id: generateId() })),
            ];

            return {
                ...prev,
                links: prev.links
                    .filter(l => l.id !== sourceId) // Remove source
                    .map(l => l.id === targetId ? { ...l, blocks: mergedBlocks } : l), // Update target
            };
        });
    }, []);

    // Increment view count
    const incrementViewCount = useCallback((linkId: string) => {
        setState(prev => ({
            ...prev,
            links: prev.links.map(l => l.id === linkId ? { ...l, viewCount: (l.viewCount || 0) + 1 } : l),
        }));
    }, []);

    // --- Smart Fallback Resolver ---
    const resolveSpace = useCallback((identifier: string, viewerContactHash?: string): PrivyLink | null => {
        const isContact = viewerContactHash
            ? state.profile?.trustedContactHashes.includes(viewerContactHash)
            : false;

        // 1. If searching by phone number and not a contact, prioritize the Default Search Identity
        if (identifier.startsWith('+') && state.profile?.searchByNumberEnabled && !isContact) {
            if (identifier === state.profile.phoneNumber) {
                const defaultId = state.profile.defaultSearchIdentityId;
                if (defaultId) {
                    const defaultSpace = state.links.find(l => l.id === defaultId && !l.archivedAt);
                    if (defaultSpace) return defaultSpace;
                }
            }
        }

        // 2. Standard lookup (Slug, Proxy, or exact Phone match)
        let space = state.links.find(l =>
            l.proxyId === identifier ||
            l.phoneNumber === identifier ||
            l.slug === identifier
        );

        if (!space) return null;

        // 3. Handle Fallback for Restricted (previously Contacts Only)
        // Since we removed 'contacts_only', we can remove this specific check or adapt it for 'approval_required' if needed.
        // For now, removing the dead code logic.
        return space;
    }, [state.links, state.profile]);

    // --- Block Actions ---
    const addBlock = useCallback((linkId: string, block: Omit<Block, 'id'>) => {
        const newBlock: Block = { ...block, id: generateId(), isHidden: block.isHidden ?? false };
        setState(prev => ({
            ...prev,
            links: prev.links.map(l => l.id === linkId ? { ...l, blocks: [...l.blocks, newBlock] } : l),
        }));
        return newBlock;
    }, []);

    const updateBlock = useCallback((linkId: string, blockId: string, updates: Partial<Block>) => {
        setState(prev => ({
            ...prev,
            links: prev.links.map(l => l.id === linkId ? {
                ...l,
                blocks: l.blocks.map(b => b.id === blockId ? { ...b, ...updates } : b),
            } : l),
        }));
    }, []);

    const deleteBlock = useCallback((linkId: string, blockId: string) => {
        setState(prev => ({
            ...prev,
            links: prev.links.map(l => l.id === linkId ? {
                ...l,
                blocks: l.blocks.filter(b => b.id !== blockId),
            } : l),
        }));
    }, []);

    const setBlockPrivacy = useCallback((linkId: string, blockId: string, privacy: BlockPrivacy) => {
        setState(prev => ({
            ...prev,
            links: prev.links.map(l => l.id === linkId ? {
                ...l,
                blocks: l.blocks.map(b => b.id === blockId ? { ...b, privacy } : b),
            } : l),
        }));
    }, []);

    // Toggle block visibility
    const toggleBlockVisibility = useCallback((linkId: string, blockId: string) => {
        setState(prev => ({
            ...prev,
            links: prev.links.map(l => l.id === linkId ? {
                ...l,
                blocks: l.blocks.map(b => b.id === blockId ? { ...b, isHidden: !b.isHidden } : b),
            } : l),
        }));
    }, []);

    // --- Access Request Actions (Velvet Rope) ---
    const requestAccess = useCallback((spaceId: string, requesterName: string) => {
        const request: AccessRequest = {
            id: generateId(),
            requesterId: generateId(),
            requesterName,
            spaceId,
            status: 'pending',
            createdAt: new Date().toISOString(),
        };
        setState(prev => ({
            ...prev,
            accessRequests: [...prev.accessRequests, request],
        }));
        return request;
    }, []);

    const approveAccess = useCallback((requestId: string) => {
        setState(prev => ({
            ...prev,
            accessRequests: prev.accessRequests.map(r =>
                r.id === requestId ? { ...r, status: 'approved' as const } : r
            ),
        }));
    }, []);

    const denyAccess = useCallback((requestId: string) => {
        setState(prev => ({
            ...prev,
            accessRequests: prev.accessRequests.map(r =>
                r.id === requestId ? { ...r, status: 'denied' as const } : r
            ),
        }));
    }, []);

    // --- Directory/Rolodex Actions ---
    const saveToDirectory = useCallback((profile: Omit<SavedProfile, 'savedAt' | 'lastSyncedAt'>) => {
        setState(prev => ({
            ...prev,
            savedDirectory: [
                ...prev.savedDirectory.filter(d => d.spaceId !== profile.spaceId),
                { ...profile, savedAt: new Date().toISOString(), lastSyncedAt: new Date().toISOString() }
            ],
        }));
    }, []);

    const removeFromDirectory = useCallback((spaceId: string) => {
        setState(prev => ({
            ...prev,
            savedDirectory: prev.savedDirectory.filter(d => d.spaceId !== spaceId),
        }));
    }, []);

    const searchDirectory = useCallback((query: string) => {
        const q = query.toLowerCase();
        return state.savedDirectory.filter(p =>
            p.ownerName.toLowerCase().includes(q) ||
            p.proxyId.includes(q) ||
            p.notes.toLowerCase().includes(q)
        );
    }, [state.savedDirectory]);

    // --- Export/Import ---
    const exportData = useCallback(() => {
        return JSON.stringify(state, null, 2);
    }, [state]);

    const importData = useCallback((jsonString: string) => {
        try {
            const imported = JSON.parse(jsonString) as AppState;
            setState(imported);
            return true;
        } catch {
            return false;
        }
    }, []);

    // --- Utility ---
    const resetAll = useCallback(() => {
        setState(DEFAULT_STATE);
    }, []);

    return {
        ...state,
        isLoaded,
        isOnline,
        // Profile
        createProfile,
        togglePanicMode,
        addTrustedContactHashes,
        updateProfile,
        // Links/Spaces
        createLink,
        createFromTemplate,
        updateLink,
        deleteLink,
        archiveLink,
        restoreLink,
        mergeLinks,
        incrementViewCount,
        resolveSpace,
        // Blocks
        addBlock,
        updateBlock,
        deleteBlock,
        setBlockPrivacy,
        toggleBlockVisibility,
        // Access Requests (Velvet Rope)
        requestAccess,
        approveAccess,
        denyAccess,
        // Directory (Rolodex)
        saveToDirectory,
        removeFromDirectory,
        searchDirectory,
        // Export/Import
        exportData,
        importData,
        // Templates
        templates: IDENTITY_TEMPLATES,
        // Utility
        resetAll,
    };
}
