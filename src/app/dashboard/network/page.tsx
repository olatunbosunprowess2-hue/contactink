'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { api } from '@/lib/api';
import { motion } from 'framer-motion';
import { Search, User, ExternalLink, Calendar, MapPin } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function MyNetworkPage() {
    const [contacts, setContacts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const loadContacts = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Fetch saved contacts with joined profile data
            const { data, error } = await supabase
                .from('saved_contacts')
                .select(`
                    id,
                    notes,
                    tags,
                    created_at,
                    contact_profiles (
                        id,
                        title,
                        slug,
                        bio,
                        avatar_url,
                        type,
                        theme_color
                    )
                `)
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (data) setContacts(data);
            setLoading(false);
        };
        loadContacts();
    }, []);

    const filteredContacts = contacts.filter(c =>
        c.contact_profiles.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.notes?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold mb-2">My Network</h1>
                    <p className="text-zinc-400">Everyone you have connected with.</p>
                </div>

                {/* Search Bar */}
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
                    <input
                        type="text"
                        placeholder="Search names, notes, tags..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    />
                </div>
            </div>

            {loading ? (
                <div className="text-zinc-500">Loading network...</div>
            ) : filteredContacts.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-zinc-800 rounded-3xl bg-zinc-900/20">
                    <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                        <User size={32} className="text-zinc-400" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Your network is empty</h3>
                    <p className="text-zinc-400 max-w-sm mx-auto">
                        Scan QR codes or save profiles from public links to build your address book.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredContacts.map((item, index) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-4 flex items-center gap-4 hover:bg-zinc-900/80 transition-colors group"
                        >
                            {/* Avatar */}
                            <div className={cn(
                                "w-16 h-16 rounded-xl flex-shrink-0 flex items-center justify-center text-white font-bold text-xl overflow-hidden",
                                item.contact_profiles.type === 'business' ? "bg-blue-600" : "bg-purple-600"
                            )}>
                                {item.contact_profiles.avatar_url ? (
                                    <img src={item.contact_profiles.avatar_url} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    item.contact_profiles.title.charAt(0)
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <h3 className="text-lg font-bold truncate">{item.contact_profiles.title}</h3>
                                <p className="text-zinc-400 text-sm truncate flex items-center gap-2">
                                    <span className="capitalize bg-zinc-800 px-2 py-0.5 rounded text-xs">
                                        {item.contact_profiles.type}
                                    </span>
                                    {item.notes && <span>• {item.notes}</span>}
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                                <Link
                                    href={`/u/${item.contact_profiles.slug}`}
                                    className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-zinc-400 hover:text-white transition-colors"
                                >
                                    <ExternalLink size={20} />
                                </Link>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
