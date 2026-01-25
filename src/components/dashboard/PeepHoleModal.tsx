'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, XCircle, Clock, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/lib/StoreProvider';
import { AccessRequest } from '@/lib/types';

interface PeepHoleModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function PeepHoleModal({ isOpen, onClose }: PeepHoleModalProps) {
    const { accessRequests, approveAccess, denyAccess, links } = useAppStore();

    const requests = accessRequests || [];
    const pendingRequests = requests.filter(r => r.status === 'pending');

    const getSpaceName = (spaceId: string) => {
        return links.find(l => l.id === spaceId)?.title || 'Unknown Space';
    };

    const handleApprove = (requestId: string) => {
        approveAccess(requestId);
    };

    const handleDeny = (requestId: string) => {
        denyAccess(requestId);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.95 }}
                        className="fixed inset-x-4 bottom-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-lg z-50"
                    >
                        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
                            {/* Header */}
                            <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-bold">Access Requests</h2>
                                    <p className="text-zinc-500 text-sm">
                                        {pendingRequests.length} pending {pendingRequests.length === 1 ? 'request' : 'requests'}
                                    </p>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-2 hover:bg-white/5 rounded-xl transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Request List */}
                            <div className="p-4 max-h-96 overflow-y-auto">
                                {pendingRequests.length === 0 ? (
                                    <div className="py-12 text-center text-zinc-500">
                                        <Clock size={32} className="mx-auto mb-4 opacity-50" />
                                        <p>No pending requests</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {pendingRequests.map((request) => (
                                            <motion.div
                                                key={request.id}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: 10 }}
                                                className="p-4 bg-black rounded-2xl border border-zinc-800"
                                            >
                                                <div className="flex items-start gap-4">
                                                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                                                        <User size={20} />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-bold truncate">{request.requesterName}</p>
                                                        <p className="text-zinc-500 text-sm">
                                                            Wants to see <span className="text-purple-400">{getSpaceName(request.spaceId)}</span>
                                                        </p>
                                                        <p className="text-zinc-600 text-xs mt-1">
                                                            {new Date(request.createdAt).toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="flex gap-2 mt-4">
                                                    <button
                                                        onClick={() => handleApprove(request.id)}
                                                        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl font-bold transition-all text-sm"
                                                    >
                                                        <Check size={16} />
                                                        Allow
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeny(request.id)}
                                                        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl font-bold transition-all text-sm"
                                                    >
                                                        <XCircle size={16} />
                                                        Deny
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* History Section */}
                            {requests.filter(r => r.status !== 'pending').length > 0 && (
                                <div className="p-4 border-t border-zinc-800">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 mb-3">Recent Decisions</p>
                                    <div className="space-y-2">
                                        {requests
                                            .filter(r => r.status !== 'pending')
                                            .slice(-3)
                                            .map((request) => (
                                                <div
                                                    key={request.id}
                                                    className="flex items-center justify-between py-2 text-sm"
                                                >
                                                    <span className="text-zinc-500 truncate">{request.requesterName}</span>
                                                    <span className={cn(
                                                        "text-[10px] font-bold uppercase px-2 py-0.5 rounded",
                                                        request.status === 'approved'
                                                            ? "bg-emerald-500/10 text-emerald-400"
                                                            : "bg-red-500/10 text-red-400"
                                                    )}>
                                                        {request.status}
                                                    </span>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
