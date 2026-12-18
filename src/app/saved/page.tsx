'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, Trash2, ExternalLink, ArrowLeft, Bookmark, Search, Phone, Mail, Globe, MapPin,
    ChevronDown, ChevronUp, Sparkles, Link2
} from 'lucide-react';
import { useAppStore } from '@/lib/StoreProvider';
import { Block, SavedProfile } from '@/lib/types';

export default function SavedProfilesPage() {
    const router = useRouter();
    const { savedDirectory, removeFromDirectory, isLoaded } = useAppStore();
    const [searchQuery, setSearchQuery] = React.useState('');
    const [expandedId, setExpandedId] = React.useState<string | null>(null);

    const filteredProfiles = (savedDirectory || []).filter(p =>
        p.ownerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.proxyId.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getBlockIcon = (block: Block) => {
        if (block.type === 'email') return <Mail size={14} />;
        if (block.type === 'call' || block.type === 'whatsapp') return <Phone size={14} />;
        if (block.type === 'address') return <MapPin size={14} />;
        if (block.type === 'url') return <Globe size={14} />;
        return <Link2 size={14} />;
    };

    const getBlockHref = (block: Block) => {
        const value = block.value;
        if (!value) return '#';
        if (block.type === 'email') return `mailto:${value}`;
        if (block.type === 'call') return `tel:${value}`;
        if (block.type === 'whatsapp') return `https://wa.me/${value.replace(/\D/g, '')}`;
        if (!value.startsWith('http')) return `https://${value}`;
        return value;
    };

    if (!isLoaded) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-slate-200 border-t-slate-900 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-slate-50">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
                <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="p-2 -ml-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div className="flex-1">
                        <h1 className="text-base font-semibold text-slate-900">Saved Contacts</h1>
                        <p className="text-xs text-slate-500">{savedDirectory?.length || 0} saved</p>
                    </div>
                </div>
            </header>

            <div className="max-w-2xl mx-auto px-4 py-6">
                {/* Search */}
                {savedDirectory && savedDirectory.length > 0 && (
                    <div className="relative mb-6">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search contacts..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-100"
                        />
                    </div>
                )}

                {/* Empty State */}
                {(!savedDirectory || savedDirectory.length === 0) && (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
                            <Bookmark size={28} className="text-slate-400" />
                        </div>
                        <h2 className="text-lg font-semibold text-slate-900 mb-2">No Saved Contacts</h2>
                        <p className="text-sm text-slate-500 max-w-xs mx-auto mb-6">
                            Scan someone's QR code and save their profile to see them here.
                        </p>
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="px-4 py-2 bg-slate-900 text-zinc-900 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                )}

                {/* Contacts List */}
                {filteredProfiles.length > 0 && (
                    <div className="space-y-3">
                        <AnimatePresence>
                            {filteredProfiles.map((contact) => {
                                const isExpanded = expandedId === contact.spaceId;
                                const has3DCard = contact.template && contact.template !== 'minimal';

                                return (
                                    <motion.div
                                        key={contact.spaceId}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                                    >
                                        {/* Contact Header */}
                                        <div
                                            onClick={() => setExpandedId(isExpanded ? null : contact.spaceId)}
                                            className="p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-50 transition-colors"
                                        >
                                            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden shrink-0">
                                                {contact.profilePhoto ? (
                                                    <img src={contact.profilePhoto} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <User size={24} className="text-slate-400" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-medium text-slate-900 truncate">{contact.ownerName}</h3>
                                                <p className="text-xs text-slate-400 truncate">
                                                    {contact.type ? `${contact.type.charAt(0).toUpperCase() + contact.type.slice(1)} • ` : ''}
                                                    #{contact.proxyId}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {has3DCard && (
                                                    <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                                                        <Sparkles size={10} />
                                                        3D Card
                                                    </span>
                                                )}
                                                {isExpanded ? (
                                                    <ChevronUp size={16} className="text-slate-400" />
                                                ) : (
                                                    <ChevronDown size={16} className="text-slate-400" />
                                                )}
                                            </div>
                                        </div>

                                        {/* Expanded Details */}
                                        {isExpanded && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="border-t border-slate-100"
                                            >
                                                <div className="p-4 space-y-3">
                                                    {/* Bio */}
                                                    {contact.bio && (
                                                        <p className="text-sm text-slate-600">{contact.bio}</p>
                                                    )}

                                                    {/* Contact Info Blocks */}
                                                    {contact.blocks && contact.blocks.length > 0 && (
                                                        <div className="space-y-2">
                                                            {contact.blocks.map((block, idx) => (
                                                                <a
                                                                    key={idx}
                                                                    href={getBlockHref(block)}
                                                                    target={block.type === 'email' || block.type === 'call' ? undefined : '_blank'}
                                                                    rel="noopener noreferrer"
                                                                    className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors group"
                                                                >
                                                                    <span className="text-slate-500">{getBlockIcon(block)}</span>
                                                                    <div className="flex-1 min-w-0">
                                                                        <p className="text-xs text-slate-400">{block.label || block.type}</p>
                                                                        <p className="text-sm text-slate-900 truncate">{block.value}</p>
                                                                    </div>
                                                                    <ExternalLink size={12} className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                                </a>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {(!contact.blocks || contact.blocks.length === 0) && !contact.bio && (
                                                        <p className="text-sm text-slate-400 italic">No contact details saved.</p>
                                                    )}

                                                    {/* Actions */}
                                                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                                                        {has3DCard && (
                                                            <button
                                                                onClick={() => router.push(`/studio/${contact.spaceId}`)}
                                                                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-xs font-medium hover:opacity-90 transition-opacity"
                                                            >
                                                                <Sparkles size={14} />
                                                                View 3D Card
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => router.push(`/p/${contact.spaceId}`)}
                                                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-200 transition-colors"
                                                        >
                                                            <ExternalLink size={14} />
                                                            View Full Profile
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                if (confirm(`Remove ${contact.ownerName}?`)) {
                                                                    removeFromDirectory(contact.spaceId);
                                                                }
                                                            }}
                                                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                            title="Remove"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>

                                                    {/* Saved Date */}
                                                    <p className="text-[10px] text-slate-400 text-center pt-1">
                                                        Saved on {new Date(contact.savedAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        )}
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}

                {/* No results */}
                {searchQuery && filteredProfiles.length === 0 && savedDirectory && savedDirectory.length > 0 && (
                    <div className="text-center py-12">
                        <p className="text-slate-500 text-sm">No contacts match "{searchQuery}"</p>
                    </div>
                )}
            </div>
        </main>
    );
}
