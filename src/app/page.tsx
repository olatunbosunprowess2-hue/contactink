'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Shield, Clock, Lock, ArrowRight, Briefcase, Users, Sparkles, QrCode, Eye, EyeOff } from 'lucide-react';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
};

function IdentityCard({ icon: Icon, title, handle, accent, rows, className = '' }: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string; handle: string; accent: string; rows: string[]; className?: string;
}) {
  return (
    <div className={`rounded-[28px] bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.08)] ring-1 ring-black/5 ${className}`}>
      <div className="flex items-center gap-4">
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${accent}`}>
          <Icon size={22} className="text-white" />
        </div>
        <div className="text-left">
          <p className="font-semibold tracking-tight text-zinc-900">{title}</p>
          <p className="text-sm text-zinc-500">{handle}</p>
        </div>
        <span className="ml-auto flex items-center gap-1.5 text-xs font-medium text-emerald-600">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> Live
        </span>
      </div>
      <div className="mt-5 space-y-2">
        {rows.map((r) => (
          <div key={r} className="rounded-2xl bg-zinc-50 px-4 py-3 text-left text-sm font-medium text-zinc-700 ring-1 ring-black/5">{r}</div>
        ))}
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f5f5f7] font-sans text-zinc-900 antialiased selection:bg-blue-100">
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-black/5 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-zinc-900 text-sm font-bold text-white">C</div>
            <span className="text-lg font-semibold tracking-tight">ContactInk</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="hidden text-sm font-medium text-zinc-600 transition hover:text-zinc-900 sm:block">Dashboard</Link>
            <Link href="/onboarding" className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700 active:scale-95">Get started</Link>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden pt-40 pb-24">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-br from-blue-200/50 via-purple-200/40 to-pink-200/40 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-6 text-center">
          <motion.p {...fadeUp} className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">One person. Separate lives.</motion.p>
          <motion.h1 {...fadeUp} className="text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
            Your work life,<br />social life and creator life —<br />
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">beautifully separate.</span>
          </motion.h1>
          <motion.p {...fadeUp} className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-zinc-500 md:text-xl">
            ContactInk gives each part of your life its own contact profile. Share the right one, with the right people, and switch any of them off in a tap. No one gets everything by default.
          </motion.p>
          <motion.div {...fadeUp} className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/onboarding" className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 active:scale-95">
              Create your first identity <ArrowRight size={18} />
            </Link>
            <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-base font-semibold text-zinc-900 ring-1 ring-black/10 transition hover:bg-zinc-50 active:scale-95">View dashboard</Link>
          </motion.div>
          <motion.div {...fadeUp} className="relative mx-auto mt-20 grid max-w-4xl gap-5 sm:grid-cols-3">
            <IdentityCard icon={Briefcase} title="Work" handle="contactink/you-work" accent="bg-emerald-500" rows={['Work email', 'LinkedIn', 'Book a call']} className="sm:translate-y-6" />
            <IdentityCard icon={Users} title="Social" handle="contactink/you" accent="bg-blue-500" rows={['WhatsApp', 'Instagram', 'Phone']} />
            <IdentityCard icon={Sparkles} title="Creator" handle="contactink/you-creates" accent="bg-pink-500" rows={['YouTube', 'TikTok', 'Brand enquiries']} className="sm:translate-y-6" />
          </motion.div>
        </div>
      </section>

      <section className="bg-white py-28">
        <div className="mx-auto max-w-6xl px-6">
          <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
            <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">Share less.<br />Control more.</h2>
            <p className="mt-5 text-lg text-zinc-500">Three simple ideas, designed to feel effortless.</p>
          </motion.div>
          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {[
              { icon: QrCode, title: 'One profile per life', body: 'Work, social, creator, dating, gaming — each identity has its own link, QR code and contact details.', tint: 'bg-blue-50 text-blue-600' },
              { icon: Eye, title: 'You approve who sees it', body: 'Velvet Rope mode means strangers request access first. Business hours pause your work profile when the day ends.', tint: 'bg-purple-50 text-purple-600' },
              { icon: EyeOff, title: 'Panic Mode, one tap', body: 'Need privacy right now? Hide every profile instantly, and bring them back when you are ready.', tint: 'bg-rose-50 text-rose-600' },
            ].map((f) => (
              <motion.div key={f.title} {...fadeUp} className="rounded-[28px] bg-[#f5f5f7] p-8 ring-1 ring-black/5">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${f.tint}`}><f.icon size={22} /></div>
                <h3 className="mt-6 text-xl font-semibold tracking-tight">{f.title}</h3>
                <p className="mt-3 leading-relaxed text-zinc-500">{f.body}</p>
              </motion.div>
            ))}
          </div>
          <motion.div {...fadeUp} className="mt-5 grid gap-10 rounded-[28px] bg-zinc-900 p-10 text-white md:grid-cols-3 md:p-14">
            {[
              { icon: Shield, title: 'Private by default', body: 'Your account details are never publicly readable. Only profiles you publish can be seen.' },
              { icon: Clock, title: 'Hours that respect you', body: 'Work contacts reach you at work. Evenings belong to your other lives.' },
              { icon: Lock, title: 'No app needed to view', body: 'Anyone you share with opens your profile in their browser — clean, fast, no sign-up.' },
            ].map((f) => (
              <div key={f.title}>
                <f.icon size={26} className="text-blue-400" />
                <h3 className="mt-5 text-lg font-semibold tracking-tight">{f.title}</h3>
                <p className="mt-2 leading-relaxed text-zinc-400">{f.body}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-28">
        <motion.div {...fadeUp} className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">Ready to separate<br />your lives?</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-zinc-500">Keep your work, social and creator lives separate — and decide who reaches which you.</p>
          <Link href="/onboarding" className="mt-10 inline-flex items-center gap-2 rounded-full bg-zinc-900 px-9 py-4 text-base font-semibold text-white transition hover:bg-zinc-700 active:scale-95">
            Start free <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      <footer className="border-t border-black/5 bg-white py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 md:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-xs font-bold text-white">C</div>
            <span className="text-sm font-semibold">ContactInk</span>
            <span className="text-sm text-zinc-400">© 2026</span>
          </div>
          <p className="text-sm text-zinc-400">One person. Separate lives.</p>
        </div>
      </footer>
    </div>
  );
}
