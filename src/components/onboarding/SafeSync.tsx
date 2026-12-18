'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowLeft, Upload, CheckCircle2, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SafeSyncProps {
    onBack: () => void;
    onFinish: (hashes: string[]) => void;
}

// Simple SHA-256 hash function using Web Crypto API
async function hashPhoneNumber(phone: string): Promise<string> {
    const normalized = phone.replace(/\D/g, '');
    const encoder = new TextEncoder();
    const data = encoder.encode(normalized);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export default function SafeSync({ onBack, onFinish }: SafeSyncProps) {
    const [isSyncing, setIsSyncing] = React.useState(false);
    const [isDone, setIsDone] = React.useState(false);
    const [contactCount, setContactCount] = React.useState(0);
    const [hashes, setHashes] = React.useState<string[]>([]);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsSyncing(true);

        try {
            const text = await file.text();
            // Assume file is a list of phone numbers, one per line (or comma-separated)
            const phoneNumbers = text
                .split(/[\n,]+/)
                .map(p => p.trim())
                .filter(p => p.length > 0);

            const hashedNumbers: string[] = [];
            for (const phone of phoneNumbers) {
                const hash = await hashPhoneNumber(phone);
                hashedNumbers.push(hash);
            }

            setHashes(hashedNumbers);
            setContactCount(hashedNumbers.length);
            setIsDone(true);
        } catch (err) {
            console.error('Error processing contacts:', err);
        } finally {
            setIsSyncing(false);
        }
    };

    const handleFinish = () => {
        onFinish(hashes);
    };

    return (
        <div className="max-w-xl mx-auto px-4 py-12">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
            >
                <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-emerald-500/20">
                    <ShieldCheck size={40} />
                </div>

                <h1 className="text-4xl font-bold mb-4 tracking-tight leading-tight">Safe Sync</h1>
                <p className="text-zinc-400 text-lg mb-10 leading-relaxed">
                    Want friends to find you? Upload a list of phone numbers (one per line).
                    <span className="block mt-2 font-medium text-zinc-600">We only store SHA-256 hashes locally. Numbers never leave your device.</span>
                </p>

                <div className="space-y-4 mb-12">
                    {!isDone ? (
                        <>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".txt,.csv"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isSyncing}
                                className={cn(
                                    "w-full py-4 rounded-2xl font-semibold text-lg flex items-center justify-center gap-3 transition-all duration-300",
                                    isSyncing
                                        ? "bg-zinc-100 text-zinc-500 cursor-wait"
                                        : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20"
                                )}
                            >
                                {isSyncing ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Hashing Contacts...
                                    </>
                                ) : (
                                    <>
                                        <Upload size={20} />
                                        Upload Contact List (.txt or .csv)
                                    </>
                                )}
                            </button>
                            <div className="flex items-center gap-3 text-zinc-600 text-sm justify-center">
                                <FileText size={16} />
                                <span>Format: One phone number per line</span>
                            </div>
                        </>
                    ) : (
                        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-4 text-emerald-400 font-medium animate-in fade-in zoom-in duration-500">
                            <CheckCircle2 size={24} />
                            {contactCount} contacts hashed and saved locally!
                        </div>
                    )}

                    <button
                        onClick={handleFinish}
                        className="w-full py-4 rounded-2xl font-semibold text-lg bg-white border border-zinc-200 text-zinc-400 hover:text-zinc-900 hover:border-zinc-300 transition-all duration-300"
                    >
                        {isDone ? "Go to Dashboard" : "Skip for now"}
                    </button>
                </div>

                {!isSyncing && !isDone && (
                    <button
                        onClick={onBack}
                        className="flex items-center gap-2 text-zinc-600 hover:text-zinc-400 transition-colors mx-auto"
                    >
                        <ArrowLeft size={16} />
                        Prev Step
                    </button>
                )}
            </motion.div>
        </div>
    );
}
