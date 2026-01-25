'use client';

import React, { use, useEffect, useState } from 'react';
import CardStudio from '@/components/studio/CardStudio';

export default function RenderPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const { id } = resolvedParams;
    const [mode, setMode] = useState<'2d' | '3d'>('2d');
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        const search = new URLSearchParams(window.location.search);
        const m = search.get('mode');
        if (m === '3d') setMode('3d');

        // Check for Puppeteer-injected data
        if (typeof window !== 'undefined' && (window as any).__PRELOADED_DATA__) {
            setData((window as any).__PRELOADED_DATA__);
        }
    }, []);

    if (!data) {
        return <div className="text-white">Waiting for data injection...</div>;
    }

    return (
        <div style={{
            width: '100vw',
            height: '100vh',
            overflow: 'hidden',
            background: 'transparent'
        }}>
            <CardStudio
                data={data}
                mode="render"
                renderType={mode}
            />
        </div>
    );
}
