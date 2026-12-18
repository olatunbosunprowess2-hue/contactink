'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, User, ArrowRight, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { isDemoMode, demoSignIn, demoSignUp } from '@/lib/demo-auth';
import { cn } from '@/lib/utils';

export default function AuthForm({ onSuccess }: { onSuccess: () => void }) {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        fullName: '',
        username: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {

            if (isDemoMode) {

                if (isLogin) demoSignIn(formData.email, formData.password);

                else demoSignUp(formData.email, formData.password, formData.fullName, formData.username);

                onSuccess();

                return;

            }

            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({
                    email: formData.email,
                    password: formData.password,
                });
                if (error) throw error;
            } else {
                const { error } = await supabase.auth.signUp({
                    email: formData.email,
                    password: formData.password,
                    options: {
                        data: {
                            full_name: formData.fullName,
                            username: formData.username,
                        },
                    },
                });
                if (error) throw error;
            }
            onSuccess();
        } catch (err: any) {
            let msg = err.message || 'An error occurred';
            if (msg.includes('Email not confirmed')) {
                msg = '📧 Please check your email to confirm your account.\n\n(Dev Tip: You can disable "Confirm Email" in Supabase Auth Settings to skip this)';
            }
            if (msg.includes('User already registered')) {
                msg = 'User already exists. Please Sign In instead.';
            }
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md mx-auto">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/50 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl"
            >
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-black text-zinc-900 mb-2">
                        {isLogin ? 'Welcome Back' : 'Join ContactInk'}
                    </h2>
                    <p className="text-zinc-400">
                        {isLogin ? 'Sign in to manage your identities' : 'Create your first digital identity'}
                    </p>

                    {isDemoMode && <p className="text-xs text-zinc-400 mt-2">Demo mode — your account is saved on this device.</p>}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                    <input
                                        type="text"
                                        required
                                        placeholder="Alex Chen"
                                        className="w-full bg-white/70 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-zinc-900 focus:outline-none focus:border-blue-500 transition-colors"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Username</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">@</span>
                                    <input
                                        type="text"
                                        required
                                        placeholder="alex"
                                        className="w-full bg-white/70 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-zinc-900 focus:outline-none focus:border-blue-500 transition-colors"
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                            <input
                                type="email"
                                required
                                placeholder="alex@example.com"
                                className="w-full bg-white/70 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-zinc-900 focus:outline-none focus:border-blue-500 transition-colors"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                            <input
                                type="password"
                                required
                                placeholder="••••••••"
                                minLength={6}
                                className="w-full bg-white/70 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-zinc-900 focus:outline-none focus:border-blue-500 transition-colors"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center font-medium">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-white text-black rounded-xl font-bold text-lg hover:scale-[1.02] active:scale-[0.98] transition-all relative overflow-hidden group"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin mx-auto" strokeWidth={3} />
                        ) : (
                            <span className="flex items-center justify-center gap-2">
                                {isLogin ? 'Sign In' : 'Create Account'}
                                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </span>
                        )}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-sm text-zinc-400 hover:text-zinc-900 transition-colors"
                    >
                        {isLogin ? (
                            <>Don't have an account? <span className="font-bold underline decoration-zinc-700">Sign up</span></>
                        ) : (
                            <>Already have an account? <span className="font-bold underline decoration-zinc-700">Sign in</span></>
                        )}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
