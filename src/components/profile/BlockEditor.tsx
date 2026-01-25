'use client';

import React from 'react';
import { Plus, Link, Phone, MessageSquare, Mail, CreditCard } from 'lucide-react';
import BlockItem from './BlockItem';
import { Block, BlockType } from '@/lib/types';

interface BlockEditorProps {
    blocks: Block[];
    onAddBlock: (type: BlockType) => void;
    onDeleteBlock: (blockId: string) => void;
    onTogglePrivacy: (blockId: string) => void;
}

export default function BlockEditor({ blocks, onAddBlock, onDeleteBlock, onTogglePrivacy }: BlockEditorProps) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                    { type: 'url', icon: Link, label: 'URL' },
                    { type: 'call', icon: Phone, label: 'Call' },
                    { type: 'whatsapp', icon: MessageSquare, label: 'WhatsApp' },
                    { type: 'email', icon: Mail, label: 'Email' },
                    { type: 'payment', icon: CreditCard, label: 'Payment' },
                    { type: 'sms', icon: MessageSquare, label: 'SMS' },
                ].map((item) => (
                    <button
                        key={item.type}
                        onClick={() => onAddBlock(item.type as BlockType)}
                        className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all group"
                    >
                        <item.icon size={20} className="text-zinc-500 group-hover:text-blue-500 transition-colors" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{item.label}</span>
                    </button>
                ))}
            </div>

            <div className="space-y-3">
                {blocks.map((block) => (
                    <BlockItem
                        key={block.id}
                        {...block}
                        onDelete={() => onDeleteBlock(block.id)}
                        onTogglePrivacy={() => onTogglePrivacy(block.id)}
                    />
                ))}
                {blocks.length === 0 && (
                    <div className="py-12 text-center rounded-3xl border-2 border-dashed border-zinc-800">
                        <p className="text-zinc-500 text-sm">No content blocks yet. Add one above!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
