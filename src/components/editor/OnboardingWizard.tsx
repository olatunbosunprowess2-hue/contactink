"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Check, Sparkles, User, GraduationCap, Palette } from 'lucide-react';
import { useAppStore } from '@/lib/StoreProvider';
import { LinkType, BlockType } from '@/lib/types';

interface OnboardingWizardProps {
    linkId: string;
    type: LinkType;
    onComplete: () => void;
}

export default function OnboardingWizard({ linkId, type, onComplete }: OnboardingWizardProps) {
    const { updateLink, addBlock } = useAppStore();
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState<Record<string, string>>({});

    // === CONFIGURATION ===
    const title =
        type === 'personal' ? "Let's introduce you properly." :
            type === 'education' ? "Tell us about your studies." :
                type === 'creator' ? "Let's set up your brand." :
                    "Welcome to your new profile.";

    const questions =
        type === 'personal' ? [
            { id: 'name', label: "What's your full name?", placeholder: "e.g. Alex Chen" },
            { id: 'role', label: "What do you do?", placeholder: "e.g. Product Designer" },
            { id: 'location', label: "Where are you based?", placeholder: "e.g. San Francisco, CA" },
        ] :
            type === 'education' ? [
                { id: 'school', label: "Which school/university?", placeholder: "e.g. Stanford University" },
                { id: 'major', label: "What's your major/focus?", placeholder: "e.g. Computer Science" },
                { id: 'year', label: "Class year?", placeholder: "e.g. 2026" },
            ] :
                type === 'creator' ? [
                    { id: 'brand', label: "Brand or Channel Name?", placeholder: "e.g. TechWithAlex" },
                    { id: 'niche', label: "What's your content niche?", placeholder: "e.g. Tech Reviews, Gaming" },
                    { id: 'platform', label: "Primary Platform?", placeholder: "e.g. YouTube", isSelect: true, options: ['YouTube', 'TikTok', 'Instagram', 'Twitter/X', 'Twitch'] },
                ] : [];

    // === LOGIC ===
    const currentQ = questions[step];
    const isLastStep = step === questions.length - 1;

    const handleNext = () => {
        if (!formData[currentQ.id]) return; // Require input

        if (isLastStep) {
            handleFinish();
        } else {
            setStep(s => s + 1);
        }
    };

    const handleFinish = () => {
        // Construct Bio & Title based on Type
        let bio = "";
        let pageTitle = "";

        if (type === 'personal') {
            pageTitle = formData['name'];
            bio = `${formData['role']} • ${formData['location']}`;
        } else if (type === 'education') {
            pageTitle = formData['school'];
            bio = `📚 ${formData['major']} • Class of ${formData['year']}`;
        } else if (type === 'creator') {
            pageTitle = formData['brand'];
            bio = `Creating ${formData['niche']} content on ${formData['platform']}`;

            // Auto-create social block for creators
            const platformMap: Record<string, BlockType> = {
                'YouTube': 'url', // specialized block later
                'TikTok': 'url',
                'Instagram': 'social',
                'Twitter/X': 'social',
                'Twitch': 'url'
            };
            // Simplification: just make a "Website Link" titled with the platform for now
            // In a fuller implementation, we'd map to social blocks properly.
            addBlock(linkId, { type: 'url', label: `My ${formData['platform']}`, value: '', privacy: 'global', isHidden: false });
        }

        // Save to Store
        updateLink(linkId, { title: pageTitle, bio: bio });
        onComplete();
    };

    if (questions.length === 0) return null; // No wizard for 'custom' or 'other' yet

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/90 backdrop-blur-md">
            <div className="w-full max-w-md p-8">
                <div className="mb-8 text-center">
                    <div className="w-16 h-16 mx-auto bg-gray-900 text-zinc-900 rounded-2xl flex items-center justify-center mb-4 shadow-xl rotate-3">
                        {type === 'personal' && <User size={32} />}
                        {type === 'education' && <GraduationCap size={32} />}
                        {type === 'creator' && <Sparkles size={32} />}
                    </div>
                    <h2 className="text-2xl font-black text-gray-900 mb-2">{title}</h2>
                    <div className="flex justify-center gap-1">
                        {questions.map((_, i) => (
                            <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i <= step ? 'w-8 bg-gray-900' : 'w-2 bg-gray-200'}`} />
                        ))}
                    </div>
                </div>

                <AnimatePresence mode='wait'>
                    <motion.div
                        key={step}
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -20, opacity: 0 }}
                    >
                        <label className="block text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">
                            Question {step + 1} of {questions.length}
                        </label>
                        <h3 className="text-3xl font-bold text-gray-900 mb-6 leading-tight">
                            {currentQ.label}
                        </h3>

                        {currentQ.isSelect ? (
                            <div className="grid grid-cols-2 gap-3">
                                {currentQ.options?.map(opt => (
                                    <button
                                        key={opt}
                                        onClick={() => setFormData({ ...formData, [currentQ.id]: opt })}
                                        className={`p-4 rounded-xl text-left font-bold border-2 transition-all ${formData[currentQ.id] === opt ? 'border-gray-900 bg-gray-50' : 'border-gray-100 hover:border-gray-200'}`}
                                    >
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <input
                                autoFocus
                                type="text"
                                className="w-full text-lg font-medium px-4 py-4 border-2 border-blue-200 rounded-xl focus:border-blue-400 focus:outline-none bg-blue-50/30 placeholder:text-gray-400 transition-colors"
                                placeholder={currentQ.placeholder}
                                value={formData[currentQ.id] || ''}
                                onChange={(e) => setFormData({ ...formData, [currentQ.id]: e.target.value })}
                                onKeyDown={(e) => e.key === 'Enter' && handleNext()}
                            />
                        )}
                    </motion.div>
                </AnimatePresence>

                <div className="mt-12 flex justify-end">
                    <button
                        disabled={!formData[currentQ.id]}
                        onClick={handleNext}
                        className="flex items-center gap-2 bg-gray-900 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
                    >
                        {isLastStep ? 'Complete Profile' : 'Next Step'}
                        {isLastStep ? <Check size={20} /> : <ChevronRight size={20} />}
                    </button>
                </div>
            </div>
        </div>
    );
}
