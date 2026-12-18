'use client';

import React from 'react';
import { useOfflineDirectory } from '@/hooks/useOfflineDirectory';
import { Search, WifiOff, User, Hash, MoreHorizontal, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DirectoryList() {
    const { directory, isOffline, offlineSearch } = useOfflineDirectory();
    const [searchQuery, setSearchQuery] = React.useState('');

    const filtered = searchQuery ? offlineSearch(searchQuery) : directory;

    return (
        <div className="space-y-6">
            <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-zinc-900 transition-colors" size={20} />
                <input
                    type="text"
                    placeholder="Search your Smart Rolodex..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-zinc-200 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-sm font-medium"
                />
                {isOffline && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-[10px] font-bold text-orange-500 uppercase tracking-widest bg-orange-500/10 px-2 py-1 rounded">
                        <WifiOff size={10} />
                        Offline Mode
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 gap-3">
                {filtered.map((item) => (
                    <div
                        key={item.id}
                        className="flex items-center gap-4 p-4 rounded-2xl bg-white/50 border border-zinc-200 hover:border-zinc-300 transition-all cursor-pointer group"
                    >
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-700 flex items-center justify-center shrink-0">
                            <User size={20} className="text-zinc-500" />
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                                <h4 className="font-bold text-sm truncate">{item.privy_links.slug}</h4>
                                <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-tighter bg-zinc-100 px-1.5 py-0.5 rounded">
                                    {item.privy_links.ghost_id}
                                </span>
                            </div>
                            <p className="text-xs text-zinc-500 truncate">
                                {item.custom_notes || "No notes added"}
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <button className="p-3 rounded-xl bg-white/5 text-zinc-400 group-hover:text-zinc-900 transition-colors">
                                <Phone size={16} />
                            </button>
                            <button className="p-3 rounded-xl bg-white/5 text-zinc-400 group-hover:text-zinc-900 transition-colors">
                                <MoreHorizontal size={16} />
                            </button>
                        </div>
                    </div>
                ))}

                {filtered.length === 0 && (
                    <div className="py-20 text-center space-y-3">
                        <p className="text-zinc-500 font-medium">No matches found in your directory.</p>
                        <button className="text-blue-500 text-sm font-bold hover:underline">Global Search ID</button>
                    </div>
                )}
            </div>
        </div>
    );
}
