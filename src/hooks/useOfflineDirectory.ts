'use client';

import { useState, useEffect } from 'react';

const STORAGE_KEY = 'numberink_directory_cache';

export function useOfflineDirectory() {
    const [directory, setDirectory] = useState<any[]>([]);
    const [isOffline, setIsOffline] = useState(false);

    useEffect(() => {
        // Load from local storage on mount
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
            setDirectory(JSON.parse(cached));
        }

        // Monitor connectivity
        const handleOnline = () => setIsOffline(false);
        const handleOffline = () => setIsOffline(true);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        setIsOffline(!navigator.onLine);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    const cacheDirectory = (data: any[]) => {
        setDirectory(data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    };

    const offlineSearch = (query: string) => {
        const q = query.toLowerCase();
        return directory.filter(item => {
            const link = item.privy_links;
            return (
                link.slug.toLowerCase().includes(q) ||
                link.ghost_id.toLowerCase().includes(q) ||
                (item.custom_notes?.toLowerCase().includes(q)) ||
                link.link_items?.some((bi: any) => bi.label.toLowerCase().includes(q))
            );
        });
    };

    return { directory, isOffline, cacheDirectory, offlineSearch };
}
