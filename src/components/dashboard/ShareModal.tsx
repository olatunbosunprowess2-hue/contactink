'use client';

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Copy, Download, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ShareModalProps {
    isOpen: boolean;
    onClose: () => void;
    profile: any; // Using any for interface simplicity for now
}

export default function ShareModal({ isOpen, onClose, profile }: ShareModalProps) {
    if (!profile) return null;

    // Construct the public URL
    // In dev: localhost:3000/u/slug
    // In prod: contact.ink/u/slug (example)
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const shareUrl = `${origin}/u/${profile.slug}`;

    const handleCopy = () => {
        navigator.clipboard.writeText(shareUrl);
        alert("Link copied to clipboard!"); // Replace with toast later
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl"
                    >
                        {/* Header */}
                        <div className="p-4 flex items-center justify-between border-b border-zinc-800">
                            <h3 className="font-bold text-lg">Share Profile</h3>
                            <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        /* Content */
                        <div className={cn("p-8 flex flex-col items-center gap-6",
                            // Dynamic background tint based on profile type
                            profile.type === 'business' ? "bg-blue-950/20" :
                                profile.type === 'dating' ? "bg-pink-950/20" :
                                    "bg-purple-950/20"
                        )}>
                            {/* QR Code Container */}
                            <div className={cn("p-4 bg-white rounded-3xl text-black shadow-xl border-4",
                                profile.type === 'business' ? "border-blue-500" :
                                    profile.type === 'dating' ? "border-pink-500" :
                                        "border-purple-500"
                            )}>
                                <QRCodeSVG
                                    value={shareUrl}
                                    size={200}
                                    level="H"
                                    includeMargin={false}
                                    fgColor={
                                        profile.type === 'business' ? "#1e3a8a" : // Blue 900
                                            profile.type === 'dating' ? "#831843" :   // Pink 900
                                                "#581c87"                  // Purple 900
                                    }
                                    imageSettings={profile.avatar_url ? {
                                        src: profile.avatar_url,
                                        x: undefined,
                                        y: undefined,
                                        height: 48, // Bigger
                                        width: 48,
                                        excavate: true,
                                    } : undefined}
                                />
                            </div>

                            <div className="text-center">
                                <h4 className="font-bold text-xl">{profile.title}</h4>
                                <p className="text-zinc-500 text-sm">@{profile.slug}</p>
                            </div>

                            {/* Actions */}
                            <div className="grid grid-cols-2 gap-3 w-full">
                                <button
                                    onClick={handleCopy}
                                    className="flex flex-col items-center justify-center gap-2 p-4 bg-zinc-800 hover:bg-zinc-700 rounded-2xl transition-colors"
                                >
                                    <Copy size={24} className="text-blue-400" />
                                    <span className="text-sm font-medium">Copy Link</span>
                                </button>
                                <button className="flex flex-col items-center justify-center gap-2 p-4 bg-zinc-800 hover:bg-zinc-700 rounded-2xl transition-colors">
                                    <Share2 size={24} className="text-purple-400" />
                                    <span className="text-sm font-medium">Native Share</span>
                                </button>
                            </div>
                        </div>

                        {/* Footer (3D Teaser) */}
                        <div className="p-4 bg-gradient-to-r from-blue-900/20 to-purple-900/20 text-center border-t border-zinc-800">
                            <p className="text-xs text-zinc-400">
                                3D Card Studio coming soon...
                            </p>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
