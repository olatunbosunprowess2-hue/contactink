'use client';

import React, { useRef, Suspense, useState, useEffect, useCallback } from 'react';
import { Canvas, useThree, useFrame, useLoader } from '@react-three/fiber';
import {
    Environment,
    Float,
    PresentationControls,
    RoundedBox,
    Html,
    ContactShadows,
    Sparkles
} from '@react-three/drei';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import { TextureLoader } from 'three';
import { QRCodeSVG } from 'qrcode.react';
import { Palette, Type, Download, RotateCcw, Rotate3d as Rotate3D, Briefcase, Mail, Phone, Globe, Image as ImageIcon, Layout as LayoutIcon, ChevronRight, ChevronDown, Upload, RefreshCcw, Linkedin, Instagram, Twitter, Facebook, ExternalLink, Save } from 'lucide-react';
// using html-to-image for client-side capture
import { toPng } from 'html-to-image';
import { domToPng } from 'modern-screenshot'; // For composite WebGL + HTML capture

// Card Template Types
export type CardTemplate = 'minimal' | 'luxury_gold' | 'matte_black' | 'holographic' | 'silver' | 'centurion' | 'eco_green' | 'geometric_blue' | 'silk' | 'regal' | 'zen_red' | 'golden_tree' | 'modern_orange' | 'gold_wave' | 'neon_forest' | 'azure_shift' | 'crimson_wave' | 'obsidian_gold' | 'royal_purple' | 'iron_shield' | 'teal_gold' | 'glass_shield' | 'vintage_gold' | 'carbon_red' | 'teal_hex';
export type CardLayout = 'professional' | 'creative' | 'minimal' | 'heritage' | 'executive' | 'maven' | 'zuckerberg' | 'jobs' | 'gates' | 'zuckerberg_exact' | 'disney' | 'page' | 'einstein' | 'personal' | 'creator';

// Card Data Interface
export interface CardData {
    name: string;
    companyName: string;
    jobTitle: string;
    email: string;
    phone: string;
    website: string;
    address?: string;
    websites?: string[];
    logoUrl?: string;
    ghostId: string;
    slug: string;
    themeColor: string;
    profileUrl: string;
    layout: CardLayout;
    skills?: string[];
    cardType?: 'business' | 'personal' | 'creator';
    tagline?: string;
    organization?: string;
    socials?: {
        instagram?: string;
        linkedin?: string;
        twitter?: string;
        whatsapp?: string;
        snapchat?: string;
        facebook?: string;
    };
}

// Material Presets with base card colors
const MATERIAL_PRESETS: Record<CardTemplate, {
    baseColor: string;
    textColor: string;
    accentColor: string;
    metalness: number;
    roughness: number;
    label: string;
}> = {
    minimal: {
        baseColor: '#ffffff',
        textColor: '#111111',
        accentColor: '#3b82f6',
        metalness: 0.1,
        roughness: 0.9,
        label: 'Minimal'
    },
    golden_tree: {
        baseColor: '#1a2e1a',
        textColor: '#f5e6c8',
        accentColor: '#d4af37',
        metalness: 0.6,
        roughness: 0.35,
        label: 'Golden Tree'
    },
    modern_orange: {
        baseColor: '#ffffff',
        textColor: '#1a1a1a',
        accentColor: '#f97316',
        metalness: 0.1,
        roughness: 0.9,
        label: 'Modern Orange'
    },
    luxury_gold: {
        baseColor: '#D4AF37',
        textColor: '#451a03', // Dark Bronze Text
        accentColor: '#78350f', // Dark Bronze Accent (Etched look)
        metalness: 0.8,
        roughness: 0.45,
        label: 'Luxury Gold'
    },
    silver: {
        baseColor: '#e5e7eb', // lighter, cooler silver
        textColor: '#111111', // deep black for contrast
        accentColor: '#1f2937', // dark grey accent
        metalness: 0.9,
        roughness: 0.2, // smoother for more shine
        label: 'Silver'
    },
    matte_black: {
        baseColor: '#09090b', // darker zinc-950
        textColor: '#ffffff',
        accentColor: '#52525b', // lighter zinc-600 for subtle definition
        metalness: 0.2,
        roughness: 0.8, // true matte
        label: 'Matte Black'
    },
    holographic: {
        baseColor: '#0f172a', // deep slate-900 for contrast foundation
        textColor: '#ffffff',
        accentColor: '#8b5cf6', // violet-500
        metalness: 0.9,
        roughness: 0.1, // high gloss
        label: 'Holographic'
    },
    centurion: {
        baseColor: '#020617', // slate-950 obsidian
        textColor: '#ffffff',
        accentColor: '#f8fafc', // slate-50 white gold
        metalness: 0.8,
        roughness: 0.3,
        label: 'Centurion'
    },
    eco_green: {
        baseColor: '#14532d', // green-900
        textColor: '#f0fdf4',
        accentColor: '#22c55e',
        metalness: 0.4,
        roughness: 0.6,
        label: 'Eco Network'
    },
    geometric_blue: {
        baseColor: '#172554', // blue-950
        textColor: '#ffffff',
        accentColor: '#3b82f6',
        metalness: 0.7,
        roughness: 0.4,
        label: 'Geo Blue'
    },
    silk: {
        baseColor: '#e2e8f0', // slate-200
        textColor: '#1e293b',
        accentColor: '#94a3b8',
        metalness: 0.9,
        roughness: 0.25,
        label: 'Silk Wave'
    },
    regal: {
        baseColor: '#1a1a1a',
        textColor: '#fae8b0', // Goldish text
        accentColor: '#ca8a04', // Gold accent
        metalness: 0.3,
        roughness: 0.8,
        label: 'Regal Lion'
    },
    zen_red: {
        baseColor: '#7f1d1d', // Red-900
        textColor: '#ffffff',
        accentColor: '#ef4444',
        metalness: 0.3,
        roughness: 0.8,
        label: 'Zen Red'
    },


    gold_wave: {
        baseColor: '#fcd34d', // Amber-300
        textColor: '#451a03',
        accentColor: '#b45309',
        metalness: 1.0,
        roughness: 0.1,
        label: 'Gold Wave'
    },
    neon_forest: {
        baseColor: '#1a1a1a',
        textColor: '#4ade80', // Green-400
        accentColor: '#22c55e',
        metalness: 0.5,
        roughness: 0.5,
        label: 'Neon Forest'
    },
    azure_shift: {
        baseColor: '#0f172a', // Slate-900
        textColor: '#e0f2fe',
        accentColor: '#0ea5e9', // Sky-500
        metalness: 0.7,
        roughness: 0.3,
        label: 'Azure Shift'
    },
    crimson_wave: {
        baseColor: '#831843', // Pink-900
        textColor: '#ffffff',
        accentColor: '#ec4899', // Pink-500
        metalness: 0.6,
        roughness: 0.4,
        label: 'Crimson Wave'
    },
    obsidian_gold: {
        baseColor: '#1e1b4b', // Indigo-950
        textColor: '#fef3c7', // Amber-100
        accentColor: '#d97706', // Amber-600
        metalness: 0.4,
        roughness: 0.5,
        label: 'Obsidian Gold'
    },
    royal_purple: {
        baseColor: '#3b0764', // Purple-950
        textColor: '#ffffff',
        accentColor: '#a855f7', // Purple-500
        metalness: 0.5,
        roughness: 0.5,
        label: 'Royal Purple'
    },
    iron_shield: {
        baseColor: '#27272a', // Zinc-800
        textColor: '#d4d4d8', // Zinc-300
        accentColor: '#52525b', // Zinc-600
        metalness: 0.9,
        roughness: 0.1, // Very metallic
        label: 'Iron Shield'
    },
    teal_gold: {
        baseColor: '#0f4c5c', // Deep Teal
        textColor: '#fcd34d',
        accentColor: '#fbbf24',
        metalness: 0.4,
        roughness: 0.6,
        label: 'Teal Gold'
    },
    glass_shield: {
        baseColor: '#ffffff',
        textColor: '#1a1a1a',
        accentColor: '#52525b',
        metalness: 0.9,
        roughness: 0.05,
        label: 'Glass Prism'
    },
    vintage_gold: {
        baseColor: '#451a03', // Brown
        textColor: '#fbbf24',
        accentColor: '#d97706',
        metalness: 0.2,
        roughness: 0.9,
        label: 'Vintage Pattern'
    },
    carbon_red: {
        baseColor: '#09090b', // Black
        textColor: '#fecaca',
        accentColor: '#dc2626', // Red
        metalness: 0.7,
        roughness: 0.5,
        label: 'Carbon Red'
    },
    teal_hex: {
        baseColor: '#134e4a', // Teal-800
        textColor: '#ccfbf1',
        accentColor: '#2dd4bf', // Teal-400
        metalness: 0.6,
        roughness: 0.4,
        label: 'Teal Hex'
    }
};

const CenturionBorder = ({ color = 'rgba(192, 192, 192, 0.8)' }: { color?: string }) => {
    // 1. Ornate Corner Decoration (The "Greek Anthemion" Fan style)
    const CornerPiece = () => (
        <g>
            {/* The Fan */}
            <path d="M0 0 L40 0 L40 40 L0 40 Z" fill="none" /> {/* Bounding Box */}
            <path
                d="M5 5 Q 40 5 40 40 M5 5 L 15 15 M 20 5 L 25 15 M 35 5 L 35 15 M 5 20 L 15 25 M 5 35 L 15 35"
                fill="none"
                stroke={color}
                strokeWidth="4"
                strokeLinecap="round"
            />
            <circle cx="10" cy="10" r="3" fill={color} />
            <circle cx="35" cy="35" r="4" fill="none" stroke={color} strokeWidth="2" />
        </g>
    );

    // 2. Bold "Roman Scroll" Pattern (Thick and connecting)
    const RomanScrollPattern = () => (
        <pattern id="romanScroll" x="0" y="0" width="60" height="40" patternUnits="userSpaceOnUse">
            {/* Main Wave (Thick) */}
            <path
                d="M0 20 C 15 5, 25 5, 30 20 C 35 35, 45 35, 60 20"
                fill="none"
                stroke={color}
                strokeWidth="5"
                strokeLinecap="square"
            />
            {/* Interlacing Detail (Thinner) */}
            <path
                d="M10 20 C 10 10, 20 10, 20 20 C 20 30, 30 30, 30 20"
                fill="none"
                stroke={color}
                strokeWidth="2"
                opacity="0.7"
            />
            <path
                d="M40 20 C 40 10, 50 10, 50 20 C 50 30, 60 30, 60 20"
                fill="none"
                stroke={color}
                strokeWidth="2"
                opacity="0.7"
            />
            {/* Dots for detail */}
            <circle cx="30" cy="20" r="3" fill={color} />
        </pattern>
    );

    return (
        <div style={{ position: 'absolute', inset: '0', pointerEvents: 'none', zIndex: 0 }}>
            <svg width="100%" height="100%" style={{ overflow: 'visible' }}>
                <defs>
                    <RomanScrollPattern />
                    {/* Metallic Shine Gradient */}
                    <linearGradient id="boldMetal" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={color} stopOpacity="0.8" />
                        <stop offset="30%" stopColor={color} stopOpacity="1" />
                        <stop offset="70%" stopColor={color} stopOpacity="1" />
                        <stop offset="100%" stopColor={color} stopOpacity="0.8" />
                    </linearGradient>
                </defs>

                {/* A. Background Rim backing (Darker/Solid) */}
                <rect x="8" y="8" width="calc(100% - 16px)" height="calc(100% - 16px)" rx="18" fill="none" stroke={color} strokeWidth="2" opacity="0.3" />

                {/* B. The Main Pattern Track (60px Wide!) */}
                {/* Horizontal Top */}
                <rect x="50" y="10" width="calc(100% - 100px)" height="40" fill="url(#romanScroll)" />
                {/* Horizontal Bottom */}
                <rect x="50" y="calc(100% - 50px)" width="calc(100% - 100px)" height="40" fill="url(#romanScroll)" />
                {/* Vertical Left */}
                <rect x="10" y="50" width="40" height="calc(100% - 100px)" fill="url(#romanScroll)" />
                {/* Vertical Right */}
                <rect x="calc(100% - 50px)" y="50" width="40" height="calc(100% - 100px)" fill="url(#romanScroll)" />

                {/* C. Outer/Inner Framing Lines */}
                <rect x="10" y="10" width="calc(100% - 20px)" height="calc(100% - 20px)" rx="20" fill="none" stroke="url(#boldMetal)" strokeWidth="6" />
                <rect x="50" y="50" width="calc(100% - 100px)" height="calc(100% - 100px)" rx="12" fill="none" stroke={color} strokeWidth="3" opacity="0.6" />

                {/* D. CORNER CAPS (Covering the joints) */}
                {/* Top Left */}
                <g transform="translate(8, 8)">
                    <CornerPiece />
                </g>
                {/* Top Right */}
                <g transform="translate(1392, 8) scale(-1, 1)">
                    <CornerPiece />
                </g>
                {/* Bottom Left */}
                <g transform="translate(8, 832) scale(1, -1)">
                    <CornerPiece />
                </g>
                {/* Bottom Right */}
                <g transform="translate(1392, 832) scale(-1, -1)">
                    <CornerPiece />
                </g>
            </svg>
        </div>
    );
};

const CenturionBorderBold = ({ color = 'rgba(192, 192, 192, 0.8)' }: { color?: string }) => {
    // 1. Ornate Corner Decoration (The "Greek Anthemion" Fan style)
    const CornerPiece = () => (
        <g>
            {/* The Fan */}
            <path d="M0 0 L40 0 L40 40 L0 40 Z" fill="none" /> {/* Bounding Box */}
            <path
                d="M5 5 Q 40 5 40 40 M5 5 L 15 15 M 20 5 L 25 15 M 35 5 L 35 15 M 5 20 L 15 25 M 5 35 L 15 35"
                fill="none"
                stroke={color}
                strokeWidth="4"
                strokeLinecap="round"
            />
            <circle cx="10" cy="10" r="3" fill={color} />
            <circle cx="35" cy="35" r="4" fill="none" stroke={color} strokeWidth="2" />
        </g>
    );

    // 2. Bold "Roman Scroll" Pattern (Filled)
    const RomanScrollPattern = () => (
        <pattern id="romanScroll" x="0" y="0" width="60" height="40" patternUnits="userSpaceOnUse">
            {/* Main Wave (Thick & Filled) */}
            <path
                d="M0 20 C 15 5, 25 5, 30 20 C 35 35, 45 35, 60 20"
                fill="none"
                stroke={color}
                strokeWidth="5"
                strokeLinecap="square"
            />
            {/* Filled Leaf Details */}
            <path
                d="M10 20 Q 20 10 30 20 Q 20 30 10 20 Z"
                fill={color}
                opacity="0.6"
            />
            <path
                d="M40 20 Q 50 10 60 20 Q 50 30 40 20 Z"
                fill={color}
                opacity="0.6"
            />
            {/* Dots */}
            <circle cx="30" cy="20" r="4" fill={color} />
        </pattern>
    );

    return (
        <div style={{ position: 'absolute', inset: '0', pointerEvents: 'none', zIndex: 0 }}>
            <svg width="100%" height="100%" style={{ overflow: 'visible' }}>
                <defs>
                    <RomanScrollPattern />
                    {/* Metallic Shine Gradient */}
                    <linearGradient id="boldMetal" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={color} stopOpacity="0.8" />
                        <stop offset="30%" stopColor={color} stopOpacity="1" />
                        <stop offset="70%" stopColor={color} stopOpacity="1" />
                        <stop offset="100%" stopColor={color} stopOpacity="0.8" />
                    </linearGradient>
                </defs>

                {/* A. Background Rim backing (Solid base for color) */}
                <rect x="8" y="8" width="calc(100% - 16px)" height="calc(100% - 16px)" rx="18" fill="none" stroke={color} strokeWidth="2" opacity="0.3" />

                {/* B. The Main Pattern Track (60px Wide!) */}
                {/* Horizontal Top */}
                <rect x="50" y="10" width="calc(100% - 100px)" height="40" fill="url(#romanScroll)" />
                {/* Horizontal Bottom */}
                <rect x="50" y="calc(100% - 50px)" width="calc(100% - 100px)" height="40" fill="url(#romanScroll)" />
                {/* Vertical Left */}
                <rect x="10" y="50" width="40" height="calc(100% - 100px)" fill="url(#romanScroll)" />
                {/* Vertical Right */}
                <rect x="calc(100% - 50px)" y="50" width="40" height="calc(100% - 100px)" fill="url(#romanScroll)" />

                {/* C. Outer/Inner Framing Lines */}
                <rect x="10" y="10" width="calc(100% - 20px)" height="calc(100% - 20px)" rx="20" fill="none" stroke="url(#boldMetal)" strokeWidth="6" />
                <rect x="50" y="50" width="calc(100% - 100px)" height="calc(100% - 100px)" rx="12" fill="none" stroke={color} strokeWidth="4" opacity="0.8" />

                {/* D. CORNER CAPS */}
                <g transform="translate(8, 8)"> <CornerPiece /> </g>
                <g transform="translate(1392, 8) scale(-1, 1)"> <CornerPiece /> </g>
                <g transform="translate(8, 832) scale(1, -1)"> <CornerPiece /> </g>
                <g transform="translate(1392, 832) scale(-1, -1)"> <CornerPiece /> </g>
            </svg>
        </div>
    );
};

// Responsive Camera Component - adjusts camera position based on viewport size
function ResponsiveCamera() {
    const { camera, size } = useThree();

    useEffect(() => {
        // Adjust camera Z position based on viewport width
        const isMobile = size.width < 768;
        const targetZ = isMobile ? 10 : 6;
        camera.position.z = targetZ;
        camera.updateProjectionMatrix();
    }, [camera, size.width]);

    return null;
}

interface CardFaceProps {
    data: CardData;
    template: CardTemplate;
    customAccent: string;
}

function CardFace({ data, template, customAccent, hasInteracted }: CardFaceProps & { hasInteracted: boolean }) {
    const preset = MATERIAL_PRESETS[template] || MATERIAL_PRESETS['minimal'];
    const accentColor = customAccent || preset.accentColor;

    // Ghost samples for empty state visualization
    // "Smart Ghost": If user hasn't touched anything, show full demo.
    // If they HAVE interacted, show only what they typed (no fake data).
    const ghost = {
        name: data.name || (hasInteracted ? '' : (data.cardType === 'personal' ? 'Your Name' : data.cardType === 'creator' ? 'Your Brand' : 'Business Name Here')),
        jobTitle: data.jobTitle || (hasInteracted ? '' : (data.cardType === 'personal' ? 'Job Title Here' : data.cardType === 'creator' ? 'Niche / Category' : 'Service / Category')),
        companyName: data.companyName || (hasInteracted ? '' : (data.cardType === 'creator' ? 'Brand Studio' : 'Company Name Here')),
        phone: data.phone || (hasInteracted ? '' : '+1 234 567 890'),
        email: data.email || (hasInteracted ? '' : 'email@example.com'),
        website: data.website || (hasInteracted ? '' : 'www.example.com'),
        address: data.address || (hasInteracted ? '' : (data.cardType === 'personal' ? 'City, Country' : 'Company Address Here')),
        tagline: data.tagline || (hasInteracted ? '' : (data.cardType === 'personal' ? 'Your Slogan Here' : data.cardType === 'creator' ? '@handle' : 'Company Motto Here')),
        skills: data.skills && data.skills.length > 0 ? data.skills : (hasInteracted ? [] : ['Strategic Planning', 'Leadership']),
        slug: data.slug
    };

    // Background Patterns based on Template
    const generateBackground = () => {
        switch (template) {
            case 'minimal':
                return {
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                };
            case 'luxury_gold':
                return {
                    background: 'radial-gradient(circle at center, #D4AF37 0%, #AA8A2E 100%)',
                    border: 'none',
                    boxShadow: '0 0 30px rgba(212, 175, 55, 0.4)'
                };
            case 'silver':
                return {
                    background: 'linear-gradient(135deg, #f3f4f6 0%, #d1d5db 100%)',
                    border: '1px solid #9ca3af'
                };
            case 'matte_black':
                return {
                    background: '#09090b',
                    border: '1px solid #27272a'
                };
            case 'holographic':
                return {
                    background: `
                        linear-gradient(135deg, #0f172a 0%, #020617 100%),
                        radial-gradient(circle at 0% 0%, rgba(139, 92, 246, 0.3) 0%, transparent 50%),
                        radial-gradient(circle at 100% 100%, rgba(56, 189, 248, 0.3) 0%, transparent 50%)
                    `,
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                };
            case 'centurion':
                return {
                    background: '#020617',
                    border: '8px double #ffffff',
                    boxShadow: 'inset 0 0 20px rgba(255, 255, 255, 0.1)'
                };
            case 'eco_green':
                return {
                    background: `
                        radial-gradient(circle at 100% 0%, #22c55e20 0%, transparent 50%),
                        radial-gradient(circle at 0% 100%, #16653440 0%, transparent 50%),
                        repeating-linear-gradient(45deg, #14532d 0, #14532d 10px, #166534 10px, #166534 11px)
                    `
                };
            case 'geometric_blue':
                return {
                    background: `linear-gradient(135deg, #1e3a8a 0%, #172554 100%)`,
                    border: '1px solid #3b82f6'
                };
            case 'silk':
                return {
                    background: `
                        linear-gradient(120deg, #f1f5f9 0%, #e2e8f0 30%, #f8fafc 50%, #cbd5e1 70%, #f1f5f9 100%)
                    `,
                    boxShadow: 'inset 0 0 100px rgba(255,255,255,0.5)'
                };
            case 'regal':
                return {
                    background: `radial-gradient(circle at center, #27272a 0%, #000000 100%)`,
                    border: '8px solid #ca8a04',
                    outline: '4px solid #000000',
                    outlineOffset: '-16px'
                };
            case 'zen_red':
                return {
                    background: `
                        linear-gradient(135deg, #991b1b 0%, #7f1d1d 100%),
                        radial-gradient(circle at 100% 100%, #000000 0%, transparent 40%),
                        radial-gradient(circle at 0% 0%, #ef444420 0%, transparent 40%)
                    `
                };

            case 'modern_orange':
                return {
                    background: `
                        linear-gradient(115deg, #ffffff 85%, #1a1a1a 85.1%),
                        linear-gradient(115deg, transparent 83%, #f97316 83%, #f97316 87%, transparent 87%)
                    `
                };
            case 'gold_wave':
                return {
                    background: `
                        linear-gradient(45deg, #f59e0b 0%, #d97706 25%, #fbbf24 50%, #d97706 75%, #f59e0b 100%)
                    `,
                    backgroundSize: '200% 200%'
                };
            case 'neon_forest':
                return {
                    background: `
                        linear-gradient(to right, #1a1a1a 85%, #22c55e 85%, #22c55e 92%, #1a1a1a 92%),
                        radial-gradient(circle at 50% 50%, #22c55e10 0%, transparent 60%)
                    `
                };
            case 'azure_shift':
                return {
                    background: `
                        radial-gradient(ellipse at top right, #0ea5e9 0%, transparent 60%),
                        radial-gradient(ellipse at bottom left, #10b981 0%, transparent 60%),
                        linear-gradient(135deg, #0f172a 0%, #020617 100%)
                    `,
                    borderRight: '8px solid #0ea5e9'
                };
            case 'crimson_wave':
                return {
                    background: `
                        linear-gradient(45deg, #db2777 0%, #831843 100%),
                        repeating-radial-gradient(circle at 0 0, transparent 0, #00000020 10px, transparent 20px)
                    `
                };
            case 'obsidian_gold':
                return {
                    background: `
                        conic-gradient(from 45deg at 0% 100%, #d97706 0deg, #1e1b4b 90deg, #1e1b4b 360deg),
                        linear-gradient(135deg, #1e1b4b 50%, #d97706 100%)
                    `,
                    border: '4px solid #d97706'
                };
            case 'royal_purple':
                return {
                    background: `
                        linear-gradient(180deg, #3b0764 0%, #581c87 100%),
                        radial-gradient(circle at 50% 0%, #a855f740 0%, transparent 60%)
                    `
                };
            case 'iron_shield':
                return {
                    background: `
                         repeating-linear-gradient(90deg, #27272a 0, #27272a 1px, #3f3f46 1px, #3f3f46 2px)
                    `,
                    boxShadow: 'inset 0 0 50px black'
                };
            case 'teal_gold':
                return {
                    background: '#0f4c5c',
                    borderTop: '20px solid #fbbf24',
                    borderBottom: '20px solid #fbbf24',
                    backgroundImage: 'repeating-linear-gradient(45deg, #0f4c5c 0, #0f4c5c 10px, #115e72 10px, #115e72 20px)'
                };
            case 'glass_shield':
                return {
                    background: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.4)',
                    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)'
                };
            case 'vintage_gold':
                return {
                    background: `
                        radial-gradient(circle, #78350f 1px, transparent 1px) 0 0 / 20px 20px,
                        #451a03
                    `,
                    border: '8px double #d97706'
                };
            case 'carbon_red':
                return {
                    background: `
                        linear-gradient(135deg, #000000 0%, #1a1a1a 100%),
                        repeating-linear-gradient(45deg, transparent 0, transparent 2px, #dc262620 2px, #dc262620 4px)
                    `,
                    borderLeft: '24px solid #dc2626',
                    borderRight: '24px solid #dc2626'
                };
            case 'teal_hex':
                return {
                    background: `
                        radial-gradient(circle at 50% 50%, #134e4a 0%, #042f2e 100%),
                        repeating-linear-gradient(60deg, #115e5910 0, #115e5910 10px, transparent 10px, transparent 20px)
                    `,
                    border: '4px solid #2dd4bf'
                };
            default:
                return {};
        }
    };

    // Logo Placeholder Component
    const LogoPlaceholder = ({ text = "Image Here", icon }: { text?: string, icon?: React.ReactNode }) => (
        <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            border: '4px dashed currentColor',
            opacity: 0.6,
            borderRadius: '16px',
            background: 'repeating-linear-gradient(45deg, rgba(127,127,127,0.05) 0px, rgba(127,127,127,0.05) 10px, rgba(127,127,127,0.1) 10px, rgba(127,127,127,0.1) 20px)'
        }}>
            <div style={{ marginBottom: '8px', opacity: 0.8 }}>
                {icon || <ImageIcon size={48} strokeWidth={1.5} />}
            </div>
            <div style={{ fontSize: '20px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>{text}</div>
        </div>
    );







    // -- Data Density Components --
    const AddressRow = ({ opacity = 0.7, fontSize = '24px', iconSize = 24 }: { opacity?: number, fontSize?: string, iconSize?: number }) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity, fontSize, marginTop: '12px' }}>
            <span style={{ fontSize: `${iconSize}px` }}>ðŸ“</span>
            {ghost.address}
        </div>
    );

    const StandardSocialsRow = ({ color = preset.textColor, opacity = 0.8, size = 24 }: { color?: string, opacity?: number, size?: number }) => {
        if (!data.socials) return null;
        return (
            <div style={{ display: 'flex', gap: '16px', marginTop: '16px', opacity, color, flexWrap: 'wrap' }}>
                {data.socials.instagram && <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Instagram size={size} /></div>}
                {data.socials.twitter && <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Twitter size={size} /></div>}
                {data.socials.linkedin && <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Linkedin size={size} /></div>}
                {data.socials.facebook && <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Facebook size={size} /></div>}
                {data.cardType === 'personal' && data.socials.snapchat && <div style={{ fontSize: `${size}px` }}>ðŸ‘»</div>}
            </div>
        );
    };

    const renderLayout = () => {
        const getLayout = () => {
            switch (data.cardType === 'personal' ? 'personal' : data.layout) {
                case 'jobs':
                    return (
                        <div style={{
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '80px 120px',
                            color: preset.textColor,
                            fontFamily: "'Garamond', 'EB Garamond', 'Times New Roman', serif"
                        }}>
                            {/* Rainbow Apple Style - Logo on far left */}
                            <div style={{
                                width: '250px',
                                height: '250px',
                                marginRight: '100px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                filter: 'drop-shadow(0 15px 30px rgba(0,0,0,0.1))'
                            }}>
                                {data.logoUrl ? (
                                    <img src={data.logoUrl} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="Logo" />
                                ) : (
                                    <LogoPlaceholder />
                                )}
                            </div>

                            <div style={{ textAlign: 'left', flex: 1 }}>
                                {data.cardType !== 'personal' && (
                                    <div style={{ fontSize: '72px', color: accentColor, fontWeight: 800, textTransform: 'uppercase', lineHeight: 0.9, marginBottom: '16px', letterSpacing: '-2px' }}>
                                        {ghost.companyName}
                                    </div>
                                )}
                                <div style={{ fontSize: data.cardType !== 'personal' ? '56px' : '110px', fontWeight: 600, marginBottom: '12px', letterSpacing: '-2px', lineHeight: 1 }}>{ghost.name}</div>
                                {ghost.tagline && <div style={{ fontSize: '32px', fontStyle: 'italic', opacity: 0.6, marginBottom: '24px' }}>{ghost.tagline}</div>}
                                <div style={{ fontSize: '48px', opacity: 0.8, marginBottom: '20px', fontWeight: 500 }}>{ghost.jobTitle}</div>

                                {data.cardType === 'personal' && ghost.skills && (
                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '30px' }}>
                                        {ghost.skills.slice(0, 4).map((skill: string, i: number) => (
                                            <span key={i} style={{
                                                fontSize: '20px',
                                                padding: '6px 16px',
                                                borderRadius: '12px',
                                                border: `2px solid ${preset.textColor}60`,
                                                background: template === 'obsidian_gold'
                                                    ? 'rgba(255, 255, 255, 0.92)'
                                                    : `${preset.textColor}25`,
                                                color: (template === 'matte_black' || template === 'centurion')
                                                    ? '#ffffff'
                                                    : (template === 'obsidian_gold' ? accentColor : preset.textColor),
                                                fontWeight: 800,
                                                boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
                                                mixBlendMode: template === 'obsidian_gold' ? 'difference' : 'normal',
                                                filter: template === 'obsidian_gold' ? 'invert(1)' : 'none'
                                            }}>
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div style={{ fontSize: '36px', lineHeight: '1.6' }}>
                                    <div style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '6px', fontSize: '28px', opacity: 0.5, marginBottom: '16px' }}>Contact Details</div>
                                    <div>{ghost.phone}</div>
                                    <div>{ghost.email}</div>
                                    <AddressRow fontSize="32px" opacity={0.8} />
                                    <div style={{ marginTop: '16px', fontWeight: 700 }}>{ghost.website}</div>
                                    <StandardSocialsRow size={32} />
                                </div>
                            </div>
                        </div>
                    );

                case 'gates':
                    return (
                        <div style={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '60px',
                            border: `50px solid ${accentColor}`,
                            position: 'relative',
                            overflow: 'hidden',
                            color: preset.textColor
                        }}>
                            {/* Inner Ornamental Border */}
                            <div style={{
                                position: 'absolute',
                                inset: '12px',
                                border: `5px solid ${accentColor}80`,
                                pointerEvents: 'none',
                                zIndex: 1
                            }} />

                            {/* Retro Microsoft Logo Style at Top */}
                            <div style={{
                                width: '300px',
                                height: '120px',
                                marginBottom: '40px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                {data.logoUrl ? (
                                    <img src={data.logoUrl} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="Logo" />
                                ) : (
                                    <LogoPlaceholder />
                                )}
                            </div>

                            <div style={{ textAlign: 'center', fontFamily: "'Outfit', sans-serif" }}>
                                {data.cardType !== 'personal' && (
                                    <div style={{ fontSize: '80px', fontWeight: 900, color: preset.textColor, textTransform: 'uppercase', letterSpacing: '12px', lineHeight: 1, marginBottom: '20px' }}>
                                        {ghost.companyName}
                                    </div>
                                )}
                                <div style={{ fontSize: data.cardType !== 'personal' ? '52px' : '130px', fontWeight: 900, color: accentColor, textTransform: 'uppercase', letterSpacing: '12px', lineHeight: 1, marginBottom: '24px' }}>{ghost.name}</div>
                                <div style={{ fontSize: '52px', fontWeight: 700, color: preset.textColor, opacity: 0.8, textTransform: 'uppercase', letterSpacing: '18px', marginBottom: '60px' }}>{ghost.jobTitle}</div>

                                <div style={{ width: '200px', height: '6px', background: accentColor, margin: '0 auto 60px' }} />

                                <div style={{ fontSize: '36px', fontWeight: 700, color: preset.textColor, letterSpacing: '5px' }}>
                                    <div>{ghost.phone}</div>
                                    <div>{ghost.email}</div>
                                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                                        <AddressRow fontSize="28px" opacity={0.7} />
                                    </div>
                                    <div style={{ marginTop: '16px', color: accentColor }}>{ghost.website}</div>
                                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '10px' }}>
                                        <StandardSocialsRow size={28} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    );

                case 'zuckerberg_exact':
                    return (
                        <div style={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            padding: '0',
                            color: preset.textColor,
                            fontFamily: "'Inter', 'Segoe UI', sans-serif",
                            position: 'relative'
                        }}>
                            <div style={{ flex: 1, padding: '80px 120px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                <div style={{ fontSize: '52px', opacity: 0.4, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '18px', marginBottom: '12px' }}>
                                    {data.cardType === 'personal' ? "I'M" : "GENIUS AT"}
                                </div>
                                {data.cardType !== 'personal' && (
                                    <div style={{ fontSize: '90px', fontWeight: 950, letterSpacing: '-4px', lineHeight: 0.9, color: accentColor, marginBottom: '20px' }}>
                                        {ghost.companyName}
                                    </div>
                                )}
                                <div style={{ fontSize: data.cardType !== 'personal' ? '70px' : '160px', fontWeight: 950, letterSpacing: '-6px', lineHeight: 0.9, color: preset.textColor }}>{ghost.name}</div>
                                <div style={{ fontSize: '52px', opacity: 0.8, fontWeight: 800, marginTop: '24px', color: accentColor }}>{ghost.jobTitle}</div>
                            </div>

                            <div style={{
                                height: '180px',
                                background: accentColor,
                                display: 'flex',
                                alignItems: 'center',
                                padding: '0 120px',
                                color: '#fff',
                                fontSize: '36px',
                                fontWeight: 600,
                                letterSpacing: '3px'
                            }}>
                                <div style={{ flex: 1 }}>{ghost.website}</div>
                                <div style={{ opacity: 0.8 }}>{ghost.email}</div>
                                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '30px' }}>
                                    <AddressRow fontSize="24px" opacity={0.9} iconSize={24} />
                                    <StandardSocialsRow size={28} color="#fff" opacity={0.9} />
                                </div>
                            </div>
                        </div>
                    );

                case 'disney':
                    return (
                        <div style={{
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '100px',
                            color: preset.textColor,
                            fontFamily: "'Outfit', 'cursive', sans-serif"
                        }}>
                            {/* Early Disney Style illustration spot */}
                            <div style={{
                                width: '380px',
                                height: '380px',
                                marginRight: '80px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                opacity: 0.9
                            }}>
                                {data.logoUrl ? (
                                    <img src={data.logoUrl} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="Logo" />
                                ) : (
                                    <LogoPlaceholder />
                                )}
                            </div>

                            <div style={{ flex: 1 }}>
                                {data.cardType !== 'personal' && (
                                    <div style={{ fontSize: '80px', fontWeight: 950, color: accentColor, textTransform: 'uppercase', letterSpacing: '-2px', lineHeight: 0.9, marginBottom: '20px' }}>
                                        {ghost.companyName}
                                    </div>
                                )}
                                <div style={{ fontSize: data.cardType !== 'personal' ? '70px' : '140px', fontWeight: 950, color: preset.textColor, textTransform: 'uppercase', letterSpacing: '-4px', lineHeight: 0.9 }}>{ghost.name}</div>
                                <div style={{ fontSize: '52px', borderTop: `8px solid ${preset.textColor}`, display: 'inline-block', marginTop: '24px', paddingTop: '12px', fontWeight: 700 }}>{ghost.jobTitle}</div>

                                <div style={{ marginTop: '60px', fontSize: '36px', fontWeight: 600, opacity: 0.7 }}>
                                    <div>{ghost.phone}</div>
                                    <AddressRow fontSize="32px" opacity={0.6} />
                                    <div style={{ marginTop: '12px' }}>{ghost.website}</div>
                                    <div style={{ marginTop: '20px' }}>
                                        <StandardSocialsRow size={36} opacity={0.8} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    );

                case 'page':
                    return (
                        <div style={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '80px',
                            color: preset.textColor,
                            fontFamily: "'Outfit', sans-serif"
                        }}>
                            {/* Early Google Style - Logo Center Top */}
                            <div style={{
                                width: '360px',
                                height: '140px',
                                marginBottom: '50px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                {data.logoUrl ? (
                                    <img src={data.logoUrl} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="Logo" />
                                ) : (
                                    <LogoPlaceholder />
                                )}
                            </div>

                            <div style={{ textAlign: 'center' }}>
                                {data.cardType !== 'personal' && (
                                    <div style={{ fontSize: '64px', fontWeight: 800, color: accentColor, marginBottom: '16px', letterSpacing: '-2px' }}>
                                        {ghost.companyName}
                                    </div>
                                )}
                                <div style={{ fontSize: data.cardType !== 'personal' ? '56px' : '100px', fontWeight: 800, color: preset.textColor, marginBottom: '12px' }}>{ghost.name}</div>
                                <div style={{ fontSize: '42px', opacity: 0.6, fontWeight: 600, marginBottom: '50px' }}>{ghost.jobTitle}</div>

                                <div style={{ display: 'flex', gap: '50px', fontSize: '32px', fontWeight: 700, color: accentColor }}>
                                    <div>{ghost.email}</div>
                                    <div>{ghost.phone}</div>
                                </div>
                                <div style={{ marginTop: '16px', fontSize: '38px', fontWeight: 800, color: accentColor }}>{ghost.website}</div>
                                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                                    <AddressRow fontSize="24px" opacity={0.7} />
                                    <StandardSocialsRow size={28} />
                                </div>
                            </div>
                        </div>
                    );

                case 'einstein':
                    return (
                        <div style={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '120px',
                            color: preset.textColor,
                            fontFamily: "'Garamond', 'EB Garamond', serif"
                        }}>
                            <div style={{ fontSize: '100px', fontWeight: 400, marginBottom: '30px', letterSpacing: '5px' }}>
                                {data.cardType !== 'personal' ? ghost.companyName : ghost.name}
                            </div>
                            {data.cardType !== 'personal' && (
                                <div style={{ fontSize: '60px', opacity: 0.8, fontStyle: 'italic', marginBottom: '20px' }}>
                                    {ghost.name}
                                </div>
                            )}
                            <div style={{ width: '100px', height: '3px', background: preset.textColor, opacity: 0.3, marginBottom: '30px' }} />
                            <div style={{ fontSize: '48px', opacity: 0.6, fontStyle: 'italic' }}>{ghost.jobTitle}</div>

                            <div style={{ marginTop: 'auto', fontSize: '32px', opacity: 0.4, letterSpacing: '3px', textAlign: 'center' }}>
                                {ghost.email} â€¢ {ghost.phone}
                                <div style={{ display: 'flex', justifyContent: 'center', margin: '15px 0' }}>
                                    <AddressRow fontSize="28px" />
                                </div>
                                {ghost.website}
                            </div>
                        </div>
                    );

                case 'heritage':
                    return (
                        <div style={{
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '80px 120px',
                            fontFamily: "'Playfair Display', 'Georgia', serif",
                            letterSpacing: '2px',
                            background: `radial-gradient(circle at 10% 50%, ${accentColor}08 0%, transparent 60%)`,
                            color: preset.textColor
                        }}>
                            {/* Prominent Left Logo - No backing */}
                            <div style={{
                                width: '300px',
                                height: '300px',
                                marginRight: '100px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.15))'
                            }}>
                                {data.logoUrl ? (
                                    <img src={data.logoUrl} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="Logo" />
                                ) : (
                                    <LogoPlaceholder />
                                )}
                            </div>

                            <div style={{ textAlign: 'left', flex: 1 }}>
                                {data.cardType !== 'personal' && (
                                    <div style={{ fontSize: '72px', fontWeight: 900, letterSpacing: '8px', textTransform: 'uppercase', marginBottom: '12px', lineHeight: 1, color: accentColor }}>
                                        {ghost.companyName}
                                    </div>
                                )}
                                <div style={{ fontSize: data.cardType !== 'personal' ? '52px' : '120px', fontWeight: 800, letterSpacing: '8px', textTransform: 'uppercase', marginBottom: '18px', lineHeight: 1 }}>{ghost.name}</div>
                                <div style={{ fontSize: '48px', opacity: 0.7, fontStyle: 'italic', marginBottom: '40px' }}>{ghost.jobTitle}</div>
                                <div style={{ height: '6px', width: '150px', background: accentColor, marginBottom: '40px' }} />
                                <div style={{ fontSize: '32px', opacity: 0.8, lineHeight: '1.7', letterSpacing: '3px', fontWeight: 600, textTransform: 'uppercase' }}>
                                    <div>{ghost.phone}</div>
                                    <div>{ghost.email}</div>
                                    <div style={{ marginTop: '10px' }}>
                                        <AddressRow fontSize="28px" opacity={0.7} />
                                    </div>
                                    <div style={{ color: accentColor, marginTop: '20px', fontSize: '36px' }}>{ghost.website}</div>
                                    <StandardSocialsRow size={32} opacity={0.7} />
                                </div>
                            </div>
                        </div>
                    );

                case 'zuckerberg':
                    return (
                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', padding: '100px', color: preset.textColor }}>
                            {/* Giant Left Logo - No backing */}
                            <div style={{
                                marginRight: '80px',
                                width: '350px',
                                height: '350px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.2))'
                            }}>
                                {data.logoUrl ? (
                                    <img src={data.logoUrl} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="Logo" />
                                ) : (
                                    <LogoPlaceholder />
                                )}
                            </div>
                            <div>
                                <div style={{ fontSize: '60px', opacity: 0.4, letterSpacing: '24px', textTransform: 'uppercase', lineHeight: 1, fontWeight: 900 }}>I'M</div>
                                {data.cardType !== 'personal' && (
                                    <div style={{ fontSize: '90px', fontWeight: 950, marginBottom: '18px', letterSpacing: '-4px', lineHeight: 0.85, color: accentColor }}>
                                        {ghost.companyName}
                                    </div>
                                )}
                                <div style={{ fontSize: data.cardType !== 'personal' ? '70px' : '170px', fontWeight: 950, marginBottom: '18px', letterSpacing: '-8px', lineHeight: 0.85 }}>{ghost.name}</div>
                                <div style={{ fontSize: data.cardType !== 'personal' ? '42px' : '56px', opacity: 0.9, fontWeight: 800, color: data.cardType !== 'personal' ? preset.textColor : accentColor, textTransform: 'uppercase', letterSpacing: '10px' }}>{ghost.jobTitle}</div>
                                <div style={{ marginTop: '40px', fontSize: '36px', opacity: 0.6, fontWeight: 700, letterSpacing: '8px' }}>
                                    {ghost.website}
                                    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        <AddressRow fontSize="24px" opacity={0.5} />
                                        <StandardSocialsRow size={32} opacity={0.7} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    );

                case 'executive':
                    return (
                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', padding: '100px', borderLeft: `40px solid ${accentColor}`, color: preset.textColor }}>
                            {/* Integrated Left Logo - No backing */}
                            <div style={{
                                width: '300px',
                                height: '300px',
                                marginRight: '80px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                filter: 'drop-shadow(0 15px 30px rgba(0,0,0,0.1))'
                            }}>
                                {data.logoUrl ? (
                                    <img src={data.logoUrl} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="Logo" />
                                ) : (
                                    <LogoPlaceholder />
                                )}
                            </div>
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                {data.cardType !== 'personal' && (
                                    <div style={{ fontSize: '90px', fontWeight: 950, letterSpacing: '-5px', marginBottom: '12px', textTransform: 'uppercase', lineHeight: 0.85, color: accentColor }}>
                                        {ghost.companyName}
                                    </div>
                                )}
                                <div style={{ fontSize: data.cardType !== 'personal' ? '70px' : '150px', fontWeight: 950, letterSpacing: '-5px', marginBottom: '12px', textTransform: 'uppercase', lineHeight: 0.85 }}>{ghost.name}</div>
                                <div style={{ fontSize: '52px', opacity: 0.7, fontWeight: 600, letterSpacing: '12px', textTransform: 'uppercase', marginBottom: '50px' }}>{ghost.jobTitle}</div>

                                <div style={{ marginTop: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', fontSize: '32px', opacity: 0.8, fontWeight: 600, letterSpacing: '2px', paddingRight: '80px' }}>
                                    <div>
                                        <div style={{ opacity: 0.4, fontSize: '24px', marginBottom: '12px', fontWeight: 900 }}>TELEPHONE</div>
                                        {ghost.phone}
                                    </div>
                                    <div>
                                        <div style={{ opacity: 0.4, fontSize: '24px', marginBottom: '12px', fontWeight: 900 }}>EMAIL</div>
                                        {ghost.email}
                                    </div>
                                    <div style={{ gridColumn: 'span 2', marginTop: '24px' }}>
                                        <div style={{ opacity: 0.4, fontSize: '24px', marginBottom: '12px', fontWeight: 900 }}>WEBSITE / CONNECT</div>
                                        <div style={{ color: accentColor, fontSize: '56px' }}>{ghost.website}</div>
                                        <div style={{ marginTop: '20px' }}>
                                            <StandardSocialsRow size={32} opacity={0.7} />
                                        </div>
                                        <div style={{ gridColumn: 'span 2', marginTop: '10px' }}>
                                            <AddressRow fontSize="24px" opacity={0.6} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );

                case 'maven':
                    return (
                        <div style={{
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '100px',
                            background: `linear-gradient(135deg, ${accentColor}15 0%, transparent 100%)`,
                            color: preset.textColor
                        }}>
                            {/* High-Impact Logo - No backing */}
                            <div style={{
                                width: '320px',
                                height: '320px',
                                marginRight: '100px',
                                position: 'relative',
                                zIndex: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                filter: 'drop-shadow(0 40px 80px rgba(0,0,0,0.2))'
                            }}>
                                <div style={{
                                    position: 'absolute',
                                    inset: '30px',
                                    background: accentColor,
                                    opacity: 0.15,
                                    borderRadius: '50%',
                                    filter: 'blur(60px)'
                                }} />
                                {data.logoUrl ? (
                                    <img src={data.logoUrl} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', position: 'relative' }} alt="Logo" />
                                ) : (
                                    <div style={{ position: 'relative' }}><LogoPlaceholder /></div>
                                )}
                            </div>

                            <div style={{ flex: 1, overflow: 'hidden' }}>
                                <div style={{ fontSize: '170px', fontWeight: 950, lineHeight: 0.85, letterSpacing: '-8px', marginBottom: '30px' }}>
                                    {data.cardType !== 'personal' ? (
                                        <>
                                            <div style={{ fontSize: '90px', color: accentColor, marginBottom: '20px' }}>{ghost.companyName}</div>
                                            <div style={{ fontSize: '60px' }}>{ghost.name}</div>
                                        </>
                                    ) : (
                                        ghost.name.split(' ').map((part, i) => (
                                            <div key={i} style={{ color: i === 0 ? preset.textColor : accentColor }}>{part}</div>
                                        ))
                                    )}
                                </div>
                                <div style={{ fontSize: '56px', fontWeight: 800, opacity: 0.7, letterSpacing: '12px', textTransform: 'uppercase' }}>{ghost.jobTitle}</div>
                                <div style={{ marginTop: '60px', display: 'flex', gap: '60px', fontSize: '32px', fontWeight: 700, letterSpacing: '3px', opacity: 0.8 }}>
                                    <div style={{ color: accentColor, fontSize: '40px' }}>{ghost.website.replace('https://', '').replace('www.', '')}</div>
                                    <div>
                                        <div>{ghost.email}</div>
                                        <div>{ghost.phone}</div>
                                        <AddressRow fontSize="24px" opacity={0.6} />
                                    </div>
                                    <div style={{ alignSelf: 'center' }}>
                                        <StandardSocialsRow size={32} />
                                    </div>
                                </div>
                            </div>
                        </div>

                    );

                case 'creator':
                    return (
                        <div style={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '60px',
                            color: preset.textColor,
                            fontFamily: "'Outfit', sans-serif",
                            ...bgStyle
                        }}>
                            {/* Giant Central Logo */}
                            {data.logoUrl ? (
                                <div style={{
                                    width: '360px',
                                    height: '360px',
                                    marginBottom: '60px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.2))'
                                }}>
                                    <img src={data.logoUrl} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="Logo" />
                                </div>
                            ) : (
                                <div style={{
                                    width: '200px', height: '200px', borderRadius: '50%',
                                    background: accentColor,
                                    margin: '0 auto 60px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '80px', fontWeight: 900, color: '#fff'
                                }}>
                                    {ghost.name.charAt(0)}
                                </div>
                            )}

                            {/* Brand Name */}
                            <div style={{
                                fontSize: '100px',
                                fontWeight: 900,
                                textTransform: 'uppercase',
                                letterSpacing: '-2px',
                                lineHeight: 1,
                                textAlign: 'center',
                                marginBottom: '20px',
                                color: preset.textColor
                            }}>
                                {ghost.name}
                            </div>

                            {/* Tagline / Handle */}
                            <div style={{
                                fontSize: '48px',
                                fontWeight: 600,
                                opacity: 0.7,
                                textAlign: 'center',
                                marginBottom: '60px',
                                color: accentColor
                            }}>
                                {ghost.tagline || '@' + ghost.slug}
                            </div>

                            {/* Huge Socials */}
                            <div style={{
                                display: 'flex',
                                gap: '50px',
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}>
                                <StandardSocialsRow size={64} opacity={1} />
                            </div>

                            {/* Website at bottom */}
                            <div style={{
                                marginTop: '60px',
                                fontSize: '32px',
                                fontWeight: 700,
                                opacity: 0.5,
                                letterSpacing: '2px',
                                textTransform: 'uppercase'
                            }}>
                                {ghost.website}
                                {data.address && <div style={{ marginTop: '12px', fontSize: '24px', opacity: 0.6, fontWeight: 500 }}>{ghost.address}</div>}
                            </div>
                        </div>
                    );

                case 'creative':
                    return (
                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', padding: '100px', color: preset.textColor }}>
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '45%',
                                height: '100%',
                                background: `linear-gradient(135deg, ${accentColor}25, ${accentColor}08)`,
                                clipPath: 'polygon(0 0, 100% 0, 80% 100%, 0% 100%)',
                                zIndex: 0
                            }} />

                            {/* Ultra Visible Center-Left Logo - No backing */}
                            <div style={{
                                width: '350px',
                                height: '350px',
                                marginRight: '80px',
                                zIndex: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.15))'
                            }}>
                                {data.logoUrl ? (
                                    <img src={data.logoUrl} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="Logo" />
                                ) : (
                                    <LogoPlaceholder />
                                )}
                            </div>

                            <div style={{ zIndex: 1, flex: 1, overflow: 'hidden' }}>
                                {data.cardType !== 'personal' && (
                                    <div style={{ fontSize: '72px', fontWeight: 900, letterSpacing: '-2px', lineHeight: 1, color: accentColor, marginBottom: '20px' }}>
                                        {ghost.companyName}
                                    </div>
                                )}
                                <div style={{ fontSize: data.cardType !== 'personal' ? '56px' : '110px', fontWeight: 900, letterSpacing: '-3px', lineHeight: 1 }}>{ghost.name}</div>
                                <div style={{ fontSize: '52px', color: accentColor, fontWeight: 700, marginTop: '18px', textTransform: 'uppercase', letterSpacing: '6px' }}>{ghost.jobTitle}</div>

                                {data.cardType === 'personal' && ghost.skills && (
                                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '24px' }}>
                                        {ghost.skills.slice(0, 4).map((skill: string, i: number) => (
                                            <span key={i} style={{
                                                fontSize: '22px',
                                                padding: '8px 20px',
                                                borderRadius: '100px',
                                                background: 'rgba(255, 255, 255, 0.92)',
                                                color: accentColor,
                                                fontWeight: 800,
                                                boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                                            }}>
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div style={{ marginTop: '80px', fontSize: '36px', opacity: 0.8, fontWeight: 600, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <div>{ghost.email}</div>
                                    <div>{ghost.phone}</div>
                                    <AddressRow fontSize="28px" opacity={0.6} />
                                    <div style={{ fontWeight: 900, fontSize: '42px', color: accentColor, marginTop: '18px' }}>{ghost.website}</div>
                                    <div style={{ marginTop: '20px' }}>
                                        <StandardSocialsRow size={32} opacity={0.8} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    );

                case 'minimal':
                    return (
                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', padding: '120px', color: preset.textColor }}>
                            {/* Minimal Left Logo - No backing */}
                            <div style={{
                                width: '280px',
                                height: '280px',
                                marginRight: '120px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                opacity: 0.9,
                                filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.08))'
                            }}>
                                {data.logoUrl ? (
                                    <img src={data.logoUrl} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="Logo" />
                                ) : (
                                    <LogoPlaceholder />
                                )}
                            </div>
                            <div style={{ textAlign: 'left', overflow: 'hidden' }}>
                                {data.cardType !== 'personal' && (
                                    <div style={{ fontSize: '64px', fontWeight: 800, marginBottom: '20px', letterSpacing: '-2px', color: accentColor }}>
                                        {ghost.companyName}
                                    </div>
                                )}
                                <div style={{ fontSize: data.cardType !== 'personal' ? '56px' : '120px', fontWeight: 800, marginBottom: '12px', letterSpacing: '-3px' }}>{ghost.name}</div>
                                <div style={{ fontSize: '56px', opacity: 0.5, marginBottom: '60px', fontWeight: 500 }}>{ghost.jobTitle}</div>
                                <div style={{ width: '120px', height: '8px', background: accentColor, marginBottom: '30px' }} />

                                {data.cardType === 'personal' && ghost.skills && (
                                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '40px' }}>
                                        {ghost.skills.slice(0, 4).map((skill: string, i: number) => (
                                            <span key={i} style={{
                                                fontSize: '24px',
                                                fontWeight: 600,
                                                opacity: 0.9,
                                                textShadow: '0 1px 4px rgba(0,0,0,0.3)'
                                            }}>
                                                â€¢ {skill}
                                            </span>
                                        ))}
                                    </div>
                                )}
                                <div style={{ fontSize: '40px', opacity: 0.8, letterSpacing: '5px', fontWeight: 700 }}>{ghost.website}</div>
                                <div style={{ marginTop: '30px' }}>
                                    <AddressRow fontSize="24px" opacity={0.6} />
                                    <StandardSocialsRow size={28} opacity={0.6} />
                                </div>
                            </div>
                        </div>
                    );

                case 'personal':
                    return (
                        <div style={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '40px', // Increased gap
                            padding: '80px 80px 100px 80px', // Luxury padding
                            textAlign: 'left',
                            color: preset.textColor,
                            position: 'relative'
                        }}>
                            {/* Premium Borders */}
                            {(['centurion', 'luxury_gold', 'silver', 'matte_black'].includes(template)) && (
                                <CenturionBorderBold color={
                                    template === 'luxury_gold' ? 'rgba(0,0,0,0.8)' :
                                        template === 'silver' ? 'rgba(0,0,0,0.85)' :
                                            template === 'matte_black' ? 'rgba(255,255,255,0.9)' :
                                                template === 'centurion' ? 'rgba(255,255,255,0.95)' :
                                                    'rgba(255, 255, 255, 0.9)'
                                } />
                            )}

                            {/* Main Content Area: Split Columns */}
                            <div style={{ display: 'flex', gap: '60px', alignItems: 'flex-start', width: '100%' }}>
                                {/* Left Column: Photo */}
                                <div style={{
                                    width: '240px', // Slightly larger
                                    height: '280px',
                                    borderRadius: '24px',
                                    overflow: 'hidden',
                                    boxShadow: '0 20px 50px rgba(0,0,0,0.2)', // Deeper shadow
                                    flexShrink: 0
                                }}>
                                    {data.logoUrl ? (
                                        <img src={data.logoUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Profile" />
                                    ) : (
                                        <LogoPlaceholder text="Photo Here" icon="👤" />
                                    )}
                                </div>

                                {/* Right Column: Text Info Stack */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1, justifyContent: 'center', minHeight: '280px' }}>

                                    {/* Name & Tagline */}
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <div style={{ fontSize: '72px', fontWeight: 900, lineHeight: 0.9, letterSpacing: '-2px', marginBottom: '12px' }}>
                                            {ghost.name}
                                        </div>
                                        {ghost.tagline && (
                                            <div style={{ fontSize: '36px', fontWeight: 500, opacity: 0.75, fontStyle: 'italic', color: accentColor }}>
                                                {ghost.tagline}
                                            </div>
                                        )}
                                    </div>

                                    {/* Skills - Pill Style */}
                                    {ghost.skills && ghost.skills.length > 0 && (
                                        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'flex-start' }}>
                                            {ghost.skills.slice(0, 4).map((skill, i) => (
                                                <div key={i} style={{
                                                    padding: '12px 28px',
                                                    borderRadius: '100px',
                                                    background: template === 'obsidian_gold'
                                                        ? 'rgba(255, 255, 255, 0.92)'
                                                        : `${accentColor}30`,
                                                    border: `2px solid ${accentColor}`,
                                                    color: (template === 'matte_black' || template === 'centurion')
                                                        ? '#ffffff'
                                                        : (template === 'obsidian_gold' ? accentColor : accentColor),
                                                    fontSize: '24px',
                                                    fontWeight: 800,
                                                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                                                    mixBlendMode: template === 'obsidian_gold' ? 'difference' : 'normal',
                                                    filter: template === 'obsidian_gold' ? 'invert(1)' : 'none'
                                                }}>
                                                    {skill}
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Contact Info Block */}
                                    {(ghost.email || ghost.phone || ghost.address) && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '26px', fontWeight: 600, marginTop: '10px', opacity: 0.9, textShadow: '0 2px 8px rgba(0,0,0,0.4), 0 1px 3px rgba(0,0,0,0.3)' }}>
                                            {ghost.email && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <span style={{ opacity: 0.7, fontWeight: 700 }}>Email:</span>
                                                    {ghost.email}
                                                </div>
                                            )}
                                            {ghost.phone && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <span style={{ opacity: 0.7, fontWeight: 700 }}>Phone:</span>
                                                    {ghost.phone}
                                                </div>
                                            )}
                                            {ghost.address && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <span style={{ opacity: 0.7, fontWeight: 700 }}>Address:</span>
                                                    {ghost.address}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Socials - Full Width Row Below */}
                            {data.socials && (
                                <div style={{
                                    width: '100%',
                                    marginTop: '20px',
                                    paddingTop: '30px',
                                    borderTop: `2px solid ${preset.textColor}15`, // Gentle separator
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: '30px',
                                    alignItems: 'center'
                                }}>
                                    {data.socials.instagram && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '24px', fontWeight: 600 }}>
                                            <Instagram size={28} /> @{data.socials.instagram.replace('@', '')}
                                        </div>
                                    )}
                                    {data.socials.linkedin && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '24px', fontWeight: 600 }}>
                                            <Linkedin size={28} /> {data.socials.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, '')}
                                        </div>
                                    )}
                                    {data.socials.twitter && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '24px', fontWeight: 600 }}>
                                            <Twitter size={28} /> @{data.socials.twitter.replace('@', '')}
                                        </div>
                                    )}
                                    {data.socials.whatsapp && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '24px', fontWeight: 600 }}>
                                            <svg viewBox="0 0 24 24" width="28" height="28" fill="#25D366">
                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                            </svg> {data.socials.whatsapp}
                                        </div>
                                    )}
                                    {data.socials.snapchat && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '24px', fontWeight: 600 }}>
                                            <span style={{ fontSize: '26px' }}>👻</span> @{data.socials.snapchat}
                                        </div>
                                    )}
                                    {data.socials.facebook && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '24px', fontWeight: 600 }}>
                                            <Facebook size={24} className="text-blue-600" /> {data.socials.facebook.replace(/^https?:\/\/(www\.)?facebook\.com\//, '')}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Website - Absolute Bottom Center */}
                            {ghost.website && (
                                <div style={{
                                    position: 'absolute',
                                    bottom: '60px',
                                    left: 0,
                                    right: 0,
                                    textAlign: 'center',
                                    width: '100%'
                                }}>
                                    <div style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        fontSize: '28px',
                                        fontWeight: 800,
                                        color: accentColor,
                                        background: `${preset.baseColor}95`, // Stronger background for contrast
                                        padding: '10px 30px',
                                        borderRadius: '100px',
                                        textShadow: '0 2px 8px rgba(0,0,0,0.4)',
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
                                    }}>
                                        <Globe size={32} /> {ghost.website.replace(/^https?:\/\//, '')}
                                    </div>
                                </div>
                            )}

                        </div>
                    );

                case 'professional':
                default:
                    return (
                        <div style={{ height: '100%', width: '100%', position: 'relative', display: 'flex', gap: '50px', alignItems: 'center', padding: '100px' }}>
                            {(['centurion', 'luxury_gold', 'silver', 'matte_black'].includes(template)) && (
                                <CenturionBorder color={
                                    template === 'luxury_gold' ? '#78350f' :
                                        template === 'silver' ? 'rgba(0,0,0,0.85)' :
                                            template === 'matte_black' ? 'rgba(255,255,255,0.9)' :
                                                template === 'centurion' ? 'rgba(255,255,255,0.95)' :
                                                    'rgba(255, 255, 255, 0.9)'
                                } />
                            )}
                            {/* Left Aligned Prof. Logo - Matched Personal Style */}
                            <div style={{
                                width: '200px',
                                height: '240px',
                                borderRadius: '24px',
                                overflow: 'hidden',
                                boxShadow: '0 15px 40px rgba(0,0,0,0.15)',
                                flexShrink: 0
                            }}>
                                {data.logoUrl ? (
                                    <img src={data.logoUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Logo" />
                                ) : (
                                    <LogoPlaceholder />
                                )}
                            </div>

                            <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ marginBottom: '30px' }}>
                                    {/* Company Name (Top Priority) */}
                                    <div style={{ fontSize: '72px', fontWeight: 900, lineHeight: 1, letterSpacing: '-3px', color: accentColor, marginBottom: '16px' }}>
                                        {ghost.companyName}
                                    </div>

                                    {/* Company Motto (Moved Here) */}
                                    {ghost.tagline && (
                                        <div style={{ fontSize: '38px', fontWeight: 500, fontStyle: 'italic', opacity: 0.9, marginBottom: '40px' }}>
                                            "{ghost.tagline}"
                                        </div>
                                    )}

                                    {/* User Name (Smaller) */}
                                    <div style={{ fontSize: '42px', fontWeight: 500, lineHeight: 1.1, letterSpacing: '-1px', marginBottom: '16px' }}>
                                        {ghost.name}
                                    </div>

                                    {/* Job Title / Role (Pill Style) - Multiple Support */}
                                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '30px' }}>
                                        {(typeof ghost.jobTitle === 'string' ? ghost.jobTitle.split(',') : [ghost.jobTitle]).map((role: any, i: number) => {
                                            const isGoldTheme = template.includes('gold') || template === 'regal' || template === 'centurion';
                                            const pillTextColor = isGoldTheme ? '#fbbf24' : accentColor; // Force bright gold for visibility

                                            return (
                                                <div key={i} style={{
                                                    display: 'inline-block',
                                                    padding: '12px 30px',
                                                    borderRadius: '100px',
                                                    background: 'rgba(0,0,0,0.85)', // Very dark background
                                                    color: pillTextColor,
                                                    border: `2px solid ${pillTextColor}`, // Thicker matching border
                                                    fontSize: '28px',
                                                    fontWeight: 800,
                                                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                                                    textShadow: '0 2px 4px rgba(0,0,0,0.8)'
                                                }}>
                                                    {role.trim()}
                                                </div>
                                            );
                                        })}
                                    </div>


                                </div>

                                <div style={{ paddingTop: '30px', borderTop: `4px solid ${preset.textColor}20` }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', fontSize: '32px', fontWeight: 600, color: accentColor }}>
                                        <div>{ghost.email}</div>
                                        <div>{ghost.phone}</div>
                                    </div>
                                </div>
                                {/* Website Centered at Bottom (Absolute) */}
                                <div style={{
                                    position: 'absolute',
                                    bottom: '80px',
                                    left: '0',
                                    right: '0',
                                    textAlign: 'center',
                                    zIndex: 10
                                }}>
                                    <div style={{
                                        display: 'inline-block',
                                        fontSize: '28px',
                                        fontWeight: 800,
                                        color: '#ffffff',
                                        background: 'rgba(0,0,0,0.7)',
                                        padding: '12px 32px',
                                        borderRadius: '100px',
                                        boxShadow: '0 4px 16px rgba(0,0,0,0.4)'
                                    }}>
                                        {ghost.website}
                                    </div>
                                </div>
                                <div className="h-20" />
                            </div>
                        </div>

                    );
            }
            return null;
        };

        const layoutContent = getLayout();
        const bgStyle = generateBackground();

        return (
            <div id="card-face-main" style={{ height: '100%', width: '100%', position: 'relative', ...bgStyle }}>
                {/* For Glass Shield: Add "Paper" Layer to create Premium Dual-Layer look */}
                {template === 'glass_shield' && (
                    <div style={{
                        position: 'absolute',
                        inset: '60px', // Creates the "Outer Layer" glass border
                        background: 'rgba(255, 255, 255, 0.85)',
                        borderRadius: '24px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                        zIndex: 0
                    }} />
                )}

                <div id="card-face-content" style={{ position: 'relative', zIndex: 1, height: '100%' }}>
                    {layoutContent}
                </div>

                {/* Global QR Code on Front Face (Bottom Right) */}
                <div style={{
                    position: 'absolute',
                    bottom: '60px',
                    right: '60px',
                    textAlign: 'right',
                    zIndex: 20
                }}>
                    <div style={{
                        background: '#fff',
                        padding: '16px',
                        borderRadius: '24px',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
                        display: 'inline-block'
                    }}>
                        <QRCodeSVG
                            value={data.profileUrl}
                            size={180}
                            bgColor="#ffffff"
                            fgColor="#000000"
                            level="H"
                            imageSettings={data.logoUrl ? {
                                src: data.logoUrl,
                                height: 45,
                                width: 45,
                                excavate: true,
                            } : undefined}
                        />
                    </div>
                </div>
            </div>
        );
    };

    const cardContent = (
        <div
            style={{
                width: '1400px',
                height: '840px',
                padding: '0',
                fontFamily: 'Inter, system-ui, sans-serif',
                backgroundColor: 'transparent',
                color: preset.textColor,
                overflow: 'visible',
                textRendering: 'optimizeLegibility',
                pointerEvents: 'none',
                userSelect: 'none',
                boxSizing: 'border-box'
            }}
        >
            {renderLayout()}
        </div>
    );

    // When used inside R3F Canvas, return without Html wrapper
    // The Html wrapper should be applied at the call site inside Canvas
    return cardContent;
}

// Internal component to render the baked texture on the card mesh
function TextureOverlay({ url }: { url: string }) {
    const texture = useTexture(url);
    // Use meshStandardMaterial to interact with scene lighting
    return (
        <mesh position={[0, 0, 0.026]}>
            <planeGeometry args={[3.5, 2.1]} />
            <meshStandardMaterial
                map={texture}
                transparent
                opacity={1}
                roughness={0.4}
                metalness={0.0}
                toneMapped={false}
            />
        </mesh>
    );
}

// 3D Card Mesh Component

interface Card3DProps {
    data: CardData;
    template: CardTemplate;
    customAccent: string;
    hasInteracted: boolean;
    mode?: 'edit' | 'render';
    renderType?: '2d' | '3d';
    bakedTexture?: string | null;
}

function Card3D({ data, template, customAccent, hasInteracted, mode = 'edit', renderType = '2d', bakedTexture }: Card3DProps) {
    const preset = MATERIAL_PRESETS[template];
    const materialColor = preset.baseColor;
    const cardRef = useRef<THREE.Mesh>(null);

    // Default rotation for 3D export
    const containerRotation: [number, number, number] = (mode === 'render' && renderType === '3d')
        ? [0.1, -0.5, 0] // Nice angled view
        : [0, 0, 0]; // Front facing for 2D or Edit mode startup

    return (
        <Float
            speed={mode === 'render' ? 0 : 2}
            rotationIntensity={mode === 'render' ? 0 : 0.3}
            floatIntensity={mode === 'render' ? 0 : 0.4}
        >
            <PresentationControls
                global
                enabled={mode === 'edit'}
                rotation={[0, 0, 0]}
                polar={[-0.4, 0.4]}
                azimuth={[-0.8, 0.8]}
            // Keep enabled so we don't snap rotation
            >
                <group position={[0, 0, 0]} rotation={containerRotation}>
                    {bakedTexture ? (
                        <TextureOverlay url={bakedTexture} />
                    ) : (
                        <Html
                            transform
                            center
                            distanceFactor={3}
                            position={[0, 0, 0.03]}
                            pointerEvents="none"
                            occlude={false}
                            scale={0.125} // Halved scale for 2x resolution
                            style={{
                                width: '2800px', // Doubled resolution
                                height: '1680px', // Doubled resolution
                                background: 'none',
                                overflow: 'visible'
                            }}
                        >
                            {/* Supersampling Wrapper using Zoom for Sharpness */}
                            <div style={{ width: '100%', height: '100%', zoom: 2 }}>
                                <CardFace
                                    key={`${data.name}-${data.jobTitle}-${data.companyName}-${hasInteracted}-${template}`}
                                    data={data}
                                    template={template}
                                    customAccent={customAccent}
                                    hasInteracted={hasInteracted}
                                />
                            </div>
                        </Html>
                    )}

                    {/* Base Metallic Mesh */}
                    <RoundedBox
                        ref={cardRef}
                        args={[3.5, 2.1, 0.05]}
                        radius={0.05}
                        smoothness={4}
                    >
                        <meshPhysicalMaterial
                            color={materialColor}
                            metalness={preset.metalness}
                            roughness={preset.roughness}
                            envMapIntensity={1.0}
                        />
                    </RoundedBox>
                </group>
            </PresentationControls>
        </Float>
    );
}





function ResponsiveAutoFit({ mode, renderType }: { mode?: 'edit' | 'render', renderType?: '2d' | '3d' }) {
    const { camera, viewport, size } = useThree();

    useFrame(() => {
        // Card dimensions
        const cardWidth = 3.5;
        const cardHeight = 2.1;

        // Tight fit for 2D Render, loose for Edit/3D
        // 1.0 = Exact Fit (No padding) for perfect edge-to-edge 2D
        const padding = (mode === 'render' && renderType === '2d') ? 1.0 : 1.3;

        // Current aspect ratio
        const aspect = size.width / size.height;

        // Math to ensure fit
        // vFOV is in degrees, convert to radians
        const fovRad = (camera as THREE.PerspectiveCamera).fov * (Math.PI / 180);

        // Distance needed for height
        const distV = (cardHeight * padding) / (2 * Math.tan(fovRad / 2));

        // Distance needed for width
        const distH = (cardWidth * padding) / (2 * Math.tan(fovRad / 2) * aspect);

        // Use the larger distance to ensure both fit
        const targetZ = Math.max(distV, distH);

        // Smoothly interpolate camera position
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.1);
        camera.updateProjectionMatrix();
    });

    return null;
}

function LoadingCard() {
    return (
        <Html center>
            <div className="text-gray-400 text-sm animate-pulse">
                Loading 3D Scene...
            </div>
        </Html>
    );
}

function StudioReadySignal() {
    useEffect(() => {
        // Wait for textures and potential frames
        const t = setTimeout(() => {
            const div = document.createElement('div');
            div.id = 'studio-ready';
            document.body.appendChild(div);
            console.log("Studio Ready Signal Dispatched");
        }, 2000); // 2 seconds safety buffer for textures
        return () => clearTimeout(t);
    }, []);
    return null;
}

interface CardStudioProps {
    data: any;
    template?: CardTemplate;
    onTemplateChange?: (template: CardTemplate) => void;
    onLayoutChange?: (layout: CardLayout) => void;
    mode?: 'edit' | 'render';
    renderType?: '2d' | '3d';
    onSave?: (data: CardData) => void;
}

export default function CardStudio({
    data: initialData,
    template = 'luxury_gold',
    onTemplateChange,
    onLayoutChange,
    mode = 'edit',
    renderType = '2d',
    onSave
}: CardStudioProps) {
    const [captureKey, setCaptureKey] = useState(0);
    const [hasInteracted, setHasInteracted] = useState(false);
    const [controlsOpen, setControlsOpen] = useState(true);

    // Missing State Declarations
    const [activeSection, setActiveSection] = useState<'content' | 'style'>('content');
    const [cardData, setCardData] = useState<CardData>(initialData);

    // Sync cardData when initialData changes (e.g., from async fetch)
    useEffect(() => {
        setCardData(initialData);
    }, [initialData]);

    // Derived state or additional state if needed
    // Assuming customAccent might be part of cardData or separate. 
    // Based on usage 'customAccent' seems to be a separate state for local editing before save?
    // Actually, looking at lints: "Cannot find name 'customAccent'". 
    // And "Cannot find name 'updateAccentColor'".
    // Often these are:
    const [customAccent, setCustomAccent] = useState(initialData.themeColor || '#000000');

    // Helper to update fields
    const updateCardField = (field: keyof CardData, value: any) => {
        setHasInteracted(true);
        setCardData(prev => ({ ...prev, [field]: value }));
    };

    const updateSocial = (platform: keyof NonNullable<CardData['socials']>, value: string) => {
        setHasInteracted(true);
        setCardData(prev => ({
            ...prev,
            socials: {
                ...prev.socials,
                [platform]: value
            }
        }));
    };

    // Local state to handle UI updates if parent doesn't control it
    const [internalTemplate, setInternalTemplate] = useState<CardTemplate>(template);

    // Sync internal state if prop changes
    useEffect(() => {
        setInternalTemplate(template);
    }, [template]);

    const handleTemplateChange = (t: CardTemplate) => {
        setInternalTemplate(t);
        if (onTemplateChange) onTemplateChange(t);
    };

    const updateAccentColor = (color: string) => {
        setCustomAccent(color);
        // Also update cardData if strictly bound
        // setCardData(prev => ({ ...prev, themeColor: color }));
    };

    const fileInputRef = useRef<HTMLInputElement>(null);
    const skillInputRef = useRef<HTMLInputElement>(null);
    const roleInputRef = useRef<HTMLInputElement>(null);
    const exportContainerRef = useRef<HTMLDivElement>(null);

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setHasInteracted(true);
            const reader = new FileReader();
            reader.onloadend = () => {
                updateCardField('logoUrl', reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // PNG Export Handler
    const handleExportPng = async () => {
        const studioWrapper = document.getElementById('studio-canvas-wrapper');
        if (!studioWrapper) return;

        try {
            // Using domToPng from modern-screenshot to capture the composite 3D Canvas + HTML layers
            const dataUrl = await domToPng(studioWrapper, {
                scale: 4, // Ultra High Resolution
                backgroundColor: 'transparent',
                filter: (node) => {
                    // Exclude UI overlays and controls from the screenshot
                    if (node instanceof HTMLElement) {
                        return node.id !== 'studio-ui-overlay' && node.id !== 'studio-controls' && !node.classList?.contains('studio-ui');
                    }
                    return true;
                },
                features: {
                    removeControlCharacter: false
                }
            });
            const link = document.createElement('a');
            link.download = `${cardData.name || 'card'}-3d-design.png`;
            link.href = dataUrl;
            link.click();
        } catch (err) {
            console.error('Export failed:', err);
            alert('Export failed. Please try again.');
        }
    };

    // vCard Export Handler
    const handleExportVCard = () => {
        const vcard = [
            'BEGIN:VCARD',
            'VERSION:3.0',
            `FN:${cardData.name}`,
            `N:;${cardData.name};;;`,
            cardData.organization ? `ORG:${cardData.organization}` : '', // Assuming mapped from Company
            cardData.jobTitle ? `TITLE:${cardData.jobTitle}` : '',
            cardData.phone ? `TEL;TYPE=CELL:${cardData.phone}` : '',
            cardData.email ? `EMAIL:${cardData.email}` : '',
            cardData.website ? `URL:${cardData.website}` : '',
            cardData.address ? `ADR:;;${cardData.address};;;;` : '',
            `NOTE:Created with ContactInk - ${cardData.tagline || ''}`,
            'END:VCARD'
        ].filter(Boolean).join('\n');

        const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `${cardData.name || 'contact'}.vcf`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
    };

    // ... inside render ... 
    return (
        <div id="studio-root" className="h-full w-full relative">
            {/* ... export container ... */}

            <div className={`flex flex-col lg:flex-row h-full w-full overflow-hidden ${mode === 'render' ? 'bg-transparent' : 'bg-slate-50'}`}>
                {/* Left Panel: 3D Canvas */}
                <div id="studio-canvas-wrapper" className={`h-[40vh] lg:h-full lg:flex-1 relative overflow-hidden shrink-0 lg:shrink ${mode === 'render' ? 'bg-transparent' : 'bg-[#020617] bg-[radial-gradient(ellipse_at_center,_#0ea5e915_0%,_#020617_70%)]'}`}>
                    <Canvas
                        id="studio-canvas"
                        shadows
                        dpr={[1, 2]} // Support high-DPI screens
                        camera={{ position: [0, 0, 4.5], fov: 45 }}
                        gl={{ preserveDrawingBuffer: true, antialias: true, alpha: true }}
                        className="w-full h-full"
                    >
                        {/* Lighting & Environment */}
                        <Environment preset="city" />
                        <ambientLight intensity={1.2} color="#cffafe" />
                        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} color="#e0f2fe" castShadow />
                        <pointLight position={[-10, -10, -10]} intensity={1} color="#0ea5e9" />
                        <Sparkles count={200} scale={6} size={2} speed={0.4} opacity={0.4} color="#cffafe" />

                        {/* The 3D Card with mesh + HTML overlay */}
                        <Suspense fallback={<LoadingCard />}>
                            <Card3D
                                data={cardData}
                                template={internalTemplate}
                                customAccent={customAccent}
                                hasInteracted={hasInteracted}
                                mode={mode}
                                renderType={renderType}
                            />
                        </Suspense>

                        {/* Helpers */}
                        <ResponsiveAutoFit mode={mode} renderType={renderType} />
                        <ContactShadows position={[0, -1.4, 0]} opacity={0.4} scale={10} blur={2.5} far={4} />
                    </Canvas>

                    {/* Floating Action Buttons UI Overlay */}
                    <div id="studio-ui-overlay" style={{ display: mode === 'render' ? 'none' : 'block' }}>
                        {mode === 'edit' && (
                            <>
                                <div id="studio-controls" className="absolute top-6 right-6 flex gap-2">
                                    {/* Toggle Sidebar Button */}
                                    <button
                                        onClick={() => setControlsOpen(!controlsOpen)}
                                        className="px-3 py-2 bg-white/10 text-white backdrop-blur-md border border-white/20 rounded-xl transition-all hover:bg-white/20 shadow-lg"
                                    >
                                        <LayoutIcon size={20} />
                                    </button>

                                    {/* Export PNG Button */}
                                    <button
                                        onClick={handleExportPng}
                                        className="px-3 py-2 bg-white/10 text-white backdrop-blur-md border border-white/20 rounded-xl transition-all hover:bg-white/20 shadow-lg"
                                        title="Download PNG"
                                    >
                                        <Download size={20} />
                                    </button>

                                    {/* Export vCard Button */}
                                    <button
                                        onClick={handleExportVCard}
                                        className="px-3 py-2 bg-white/10 text-white backdrop-blur-md border border-white/20 rounded-xl transition-all hover:bg-white/20 shadow-lg"
                                        title="Save to Contacts (vCard)"
                                    >
                                        <Save size={20} />
                                    </button>
                                </div>
                                {/* ... bottom hint ... */}
                            </>
                        )}
                    </div>
                </div>

                {/* Right Panel: Editor Sidebar - Docked & Full Height */}
                {
                    mode === 'edit' && (
                        <div className={`flex-1 lg:h-full w-full bg-white border-l border-slate-200 flex flex-col shadow-2xl lg:shadow-none z-10 shrink-0 min-h-0 transition-all duration-300 ease-in-out ${controlsOpen ? 'lg:w-[420px]' : 'lg:w-0 lg:overflow-hidden lg:border-l-0'
                            }`}>
                            <div className={`w-full lg:w-[420px] h-full flex flex-col`}>
                                {/* Fixed Header */}
                                <div className="p-6 border-b border-slate-100 bg-white z-20">
                                    <div className="flex items-center justify-between mb-2">
                                        <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                                            <Briefcase className="text-blue-600" size={24} />
                                            {initialData.cardType === 'personal' ? 'Personal Studio' : 'Studio'}
                                        </h2>
                                        <button onClick={() => setControlsOpen(false)} className="lg:hidden p-2 text-slate-400 hover:text-slate-600">
                                            <ChevronDown size={20} />
                                        </button>
                                        <button onClick={() => setControlsOpen(false)} className="hidden lg:block p-2 text-slate-400 hover:text-slate-600" title="Collapse Panel">
                                            <ChevronRight size={20} />
                                        </button>
                                    </div>
                                    <p className="text-sm text-slate-500 font-medium">
                                        {initialData.cardType === 'personal' ? 'Design your personal digital card.' : 'Design your premium 3D identity.'}
                                    </p>


                                    {/* Card Type Switcher - Only show if not forced to Personal and NOT Creator */}
                                    {initialData.cardType !== 'personal' && initialData.cardType !== 'creator' && (
                                        <div className="mt-4">
                                            <div className="flex p-1.5 bg-slate-100 rounded-xl">
                                                {(['business', 'personal'] as const).map((t) => (
                                                    <button
                                                        key={t}
                                                        onClick={() => {
                                                            setCardData(prev => ({
                                                                ...prev,
                                                                cardType: t,
                                                                layout: t === 'personal' ? 'personal' : prev.layout === 'personal' ? 'professional' : prev.layout
                                                            }));
                                                            setCaptureKey(prev => prev + 1);
                                                        }}
                                                        className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${(cardData.cardType || 'business') === t
                                                            ? 'bg-white text-blue-600 shadow-sm'
                                                            : 'text-slate-500 hover:text-slate-700'
                                                            }`}
                                                    >
                                                        {t === 'business' ? 'Company' : 'Personal'}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Tabs */}
                                    <div className="flex p-1 bg-slate-50 border border-slate-100 rounded-xl mt-4">
                                        {(['content', 'style'] as const).map((section) => (
                                            <button
                                                key={section}
                                                onClick={() => setActiveSection(section as any)}
                                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeSection === section
                                                    ? 'bg-white text-blue-600 shadow-sm border border-slate-100'
                                                    : 'text-slate-500 hover:text-slate-700'
                                                    }`}
                                            >
                                                {section.charAt(0).toUpperCase() + section.slice(1)}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Scrollable Content Area */}
                                <div className="flex-1 overflow-y-auto min-h-0 relative">
                                    <div className="p-6 space-y-8 pb-32">

                                        {activeSection === 'content' && (
                                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                                {/* -- IDENTITY SECTION -- */}
                                                <div className="space-y-6">
                                                    <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                                                        <div className="h-6 w-1 bg-blue-500 rounded-full" />
                                                        <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-tight">Essential Details</h3>
                                                    </div>

                                                    <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-5">
                                                        {/* 1. Visual Identity (Logo/Photo) */}
                                                        {/* Input Fields */}
                                                        <div>
                                                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                                                                {cardData.cardType === 'personal' ? 'Profile Picture' : cardData.cardType === 'creator' ? 'Brand / Logo' : 'Company Logo'}
                                                            </label>
                                                            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                                                <div className={`w-16 h-16 border-4 border-white shadow-sm flex-shrink-0 flex items-center justify-center bg-slate-100 overflow-hidden ${cardData.cardType === 'personal' ? 'rounded-full' : 'rounded-2xl'}`}>
                                                                    {cardData.logoUrl ? (
                                                                        <img src={cardData.logoUrl} className="w-full h-full object-cover" alt="Logo preview" />
                                                                    ) : (
                                                                        <ImageIcon className="text-slate-300" size={24} />
                                                                    )}
                                                                </div>
                                                                <div className="flex-1">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => fileInputRef.current?.click()}
                                                                        className="w-full px-4 py-2.5 bg-white border border-slate-200 hover:border-blue-300 hover:ring-2 hover:ring-blue-50 text-slate-700 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2"
                                                                    >
                                                                        <Upload size={14} />
                                                                        {cardData.cardType === 'personal' ? 'Upload Photo' : 'Upload Logo'}
                                                                    </button>
                                                                    <input
                                                                        ref={fileInputRef}
                                                                        type="file"
                                                                        className="hidden"
                                                                        accept="image/png, image/jpeg, image/jpg, image/webp"
                                                                        onChange={handleLogoUpload}
                                                                    />
                                                                    <p className="text-[10px] text-slate-400 mt-2 text-center font-medium">Supports JPG, PNG, WebP • Max 5MB</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                                                            <input
                                                                type="text"
                                                                value={cardData.name || ''}
                                                                onFocus={(e) => {
                                                                    setHasInteracted(true);
                                                                    const target = e.target;
                                                                    setTimeout(() => target.select(), 10);
                                                                }}
                                                                onChange={(e) => updateCardField('name', e.target.value)}
                                                                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-medium bg-slate-50 focus:bg-white"
                                                                placeholder="Full Name"
                                                            />
                                                        </div>
                                                        {/* 3. Tagline was here, removed to move to Optional */}

                                                        {cardData.cardType === 'personal' && (
                                                            <>
                                                                <div>
                                                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Job Title</label>
                                                                    <input
                                                                        type="text"
                                                                        value={cardData.jobTitle || ''}
                                                                        onFocus={(e) => {
                                                                            setHasInteracted(true);
                                                                            const target = e.target;
                                                                            setTimeout(() => target.select(), 10);
                                                                        }}
                                                                        onChange={(e) => updateCardField('jobTitle', e.target.value)}
                                                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-medium bg-slate-50 focus:bg-white"
                                                                        placeholder="Job Title"
                                                                    />
                                                                </div>

                                                                <div>
                                                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Your Skills</label>
                                                                    <div className="flex flex-wrap gap-2 mb-3">
                                                                        {(cardData.skills || []).map((skill, i) => (
                                                                            <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold border border-blue-100">
                                                                                {skill}
                                                                                <button
                                                                                    onClick={() => {
                                                                                        const newSkills = [...(cardData.skills || [])];
                                                                                        newSkills.splice(i, 1);
                                                                                        updateCardField('skills', newSkills);
                                                                                    }}
                                                                                    className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-red-200 text-red-500 hover:text-red-700 transition-colors text-sm font-bold"
                                                                                >&times;</button>
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                    <div className="flex gap-2">
                                                                        <input
                                                                            type="text"
                                                                            ref={skillInputRef}
                                                                            placeholder={(cardData.skills?.length || 0) >= 4 ? "Limit Reached" : "Skill Tag"}
                                                                            disabled={(cardData.skills?.length || 0) >= 4}
                                                                            onFocus={(e) => {
                                                                                setHasInteracted(true);
                                                                                const target = e.target;
                                                                                setTimeout(() => target.select(), 10);
                                                                            }}
                                                                            className={`flex-1 px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-600 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-medium bg-slate-50 focus:bg-white ${(cardData.skills?.length || 0) >= 4 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                                            onKeyDown={(e) => {
                                                                                if (e.key === 'Enter') {
                                                                                    const input = e.target as HTMLInputElement;
                                                                                    const val = input.value.trim();
                                                                                    if (val && (cardData.skills?.length || 0) < 4) {
                                                                                        updateCardField('skills', [...(cardData.skills || []), val]);
                                                                                        input.value = '';
                                                                                    }
                                                                                }
                                                                            }}
                                                                        />
                                                                        <button
                                                                            type="button"
                                                                            disabled={(cardData.skills?.length || 0) >= 4}
                                                                            onClick={() => {
                                                                                if (skillInputRef.current) {
                                                                                    const val = skillInputRef.current.value.trim();
                                                                                    if (val && (cardData.skills?.length || 0) < 4) {
                                                                                        updateCardField('skills', [...(cardData.skills || []), val]);
                                                                                        skillInputRef.current.value = '';
                                                                                    }
                                                                                }
                                                                            }}
                                                                            className={`px-6 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-sm ${(cardData.skills?.length || 0) >= 4 ? 'opacity-50 cursor-not-allowed hover:bg-slate-900' : ''}`}
                                                                        >
                                                                            Add
                                                                        </button>
                                                                        {(cardData.skills?.length || 0) >= 4 && (
                                                                            <span className="text-xs text-red-400 font-medium">Max 4 skills</span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </>
                                                        )}

                                                        {(cardData.cardType || 'business') !== 'personal' && (
                                                            <>
                                                                <div>
                                                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{cardData.cardType === 'creator' ? 'Brand Name' : 'Company Name'}</label>
                                                                    <input
                                                                        type="text"
                                                                        value={cardData.companyName || ''}
                                                                        onFocus={(e) => {
                                                                            setHasInteracted(true);
                                                                            const target = e.target;
                                                                            setTimeout(() => target.select(), 10);
                                                                        }}
                                                                        onChange={(e) => updateCardField('companyName', e.target.value)}
                                                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-medium bg-slate-50 focus:bg-white"
                                                                        placeholder={cardData.cardType === 'creator' ? 'Brand Name' : 'Company Name'}
                                                                    />
                                                                </div>
                                                                <div>
                                                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{cardData.cardType === 'creator' ? 'Niche / Category (Max 3)' : 'Job Roles (Max 3)'}</label>
                                                                    <div className="flex flex-wrap gap-2 mb-3">
                                                                        {(cardData.jobTitle ? cardData.jobTitle.split(',').filter(Boolean) : []).map((role, i) => (
                                                                            <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold border border-blue-100">
                                                                                {role.trim()}
                                                                                <button
                                                                                    onClick={() => {
                                                                                        const roles = cardData.jobTitle ? cardData.jobTitle.split(',').filter(Boolean) : [];
                                                                                        roles.splice(i, 1);
                                                                                        updateCardField('jobTitle', roles.join(','));
                                                                                    }}
                                                                                    className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-red-200 text-red-500 hover:text-red-700 transition-colors text-sm font-bold"
                                                                                >&times;</button>
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                    <div className="flex gap-2">
                                                                        <input
                                                                            type="text"
                                                                            ref={roleInputRef}
                                                                            placeholder={(cardData.jobTitle?.split(',').filter(Boolean).length || 0) >= 3 ? "Limit Reached" : (cardData.cardType === 'creator' ? "Niche / Category" : "Job Role / Title")}
                                                                            disabled={(cardData.jobTitle?.split(',').filter(Boolean).length || 0) >= 3}
                                                                            onFocus={(e) => {
                                                                                setHasInteracted(true);
                                                                                const target = e.target;
                                                                                setTimeout(() => target.select(), 10);
                                                                            }}
                                                                            className={`flex-1 px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-600 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-medium bg-slate-50 focus:bg-white ${(cardData.jobTitle?.split(',').filter(Boolean).length || 0) >= 3 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                                            onKeyDown={(e) => {
                                                                                if (e.key === 'Enter') {
                                                                                    const input = e.target as HTMLInputElement;
                                                                                    const val = input.value.trim();
                                                                                    const currentRoles = cardData.jobTitle ? cardData.jobTitle.split(',').filter(Boolean) : [];
                                                                                    if (val && currentRoles.length < 3) {
                                                                                        updateCardField('jobTitle', [...currentRoles, val].join(','));
                                                                                        input.value = '';
                                                                                    }
                                                                                }
                                                                            }}
                                                                        />
                                                                        <button
                                                                            type="button"
                                                                            disabled={(cardData.jobTitle?.split(',').filter(Boolean).length || 0) >= 3}
                                                                            onClick={() => {
                                                                                if (roleInputRef.current) {
                                                                                    const val = roleInputRef.current.value.trim();
                                                                                    const currentRoles = cardData.jobTitle ? cardData.jobTitle.split(',').filter(Boolean) : [];
                                                                                    if (val && currentRoles.length < 3) {
                                                                                        updateCardField('jobTitle', [...currentRoles, val].join(','));
                                                                                        roleInputRef.current.value = '';
                                                                                    }
                                                                                }
                                                                            }}
                                                                            className={`px-6 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-sm ${(cardData.jobTitle?.split(',').filter(Boolean).length || 0) >= 3 ? 'opacity-50 cursor-not-allowed hover:bg-slate-900' : ''}`}
                                                                        >
                                                                            Add
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </>
                                                        )}

                                                    </div>

                                                    {/* Essential Contact Info - Moved Here */}
                                                    <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-5">
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                                            <div>
                                                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Phone Number</label>
                                                                <input
                                                                    type="text"
                                                                    value={cardData.phone || ''}
                                                                    onFocus={(e) => {
                                                                        setHasInteracted(true);
                                                                        const target = e.target;
                                                                        setTimeout(() => target.select(), 10);
                                                                    }}
                                                                    onChange={(e) => updateCardField('phone', e.target.value)}
                                                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-medium bg-slate-50 focus:bg-white"
                                                                    placeholder="+__ (___) ___ - ____"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                                                                <input
                                                                    type="email"
                                                                    value={cardData.email || ''}
                                                                    onFocus={(e) => {
                                                                        setHasInteracted(true);
                                                                        const target = e.target;
                                                                        setTimeout(() => target.select(), 10);
                                                                    }}
                                                                    onChange={(e) => updateCardField('email', e.target.value)}
                                                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-medium bg-slate-50 focus:bg-white"
                                                                    placeholder="_______@______.___"
                                                                />
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                                                {cardData.cardType === 'personal' ? 'Location / City' : 'Company Address'}
                                                            </label>
                                                            <input
                                                                type="text"
                                                                value={cardData.address || ''}
                                                                onFocus={(e) => {
                                                                    setHasInteracted(true);
                                                                    const target = e.target;
                                                                    setTimeout(() => target.select(), 10);
                                                                }}
                                                                onChange={(e) => updateCardField('address', e.target.value)}
                                                                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-medium bg-slate-50 focus:bg-white"
                                                                placeholder={cardData.cardType === 'personal' ? "City, Country" : "123 Business St, City"}
                                                            />
                                                        </div>

                                                        {cardData.cardType !== 'personal' && (
                                                            <div>
                                                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                                                    Website
                                                                </label>

                                                                <div className="relative">
                                                                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                                                    <input
                                                                        type="text"
                                                                        value={cardData.website || ''}
                                                                        onFocus={(e) => {
                                                                            setHasInteracted(true);
                                                                            const target = e.target;
                                                                            setTimeout(() => target.select(), 10);
                                                                        }}
                                                                        onChange={(e) => {
                                                                            const val = e.target.value;
                                                                            setCardData(prev => ({
                                                                                ...prev,
                                                                                website: val,
                                                                                websites: [val]
                                                                            }));
                                                                        }}
                                                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-medium bg-slate-50 focus:bg-white"
                                                                        placeholder="www.website.com"
                                                                    />
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>



                                                    <div className="space-y-6 pt-2">
                                                        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                                                            <div className="h-6 w-1 bg-slate-400 rounded-full" />
                                                            <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-tight">Optional / Other</h3>
                                                        </div>

                                                        <div className="space-y-5">
                                                            {/* Tagline Moved Here */}
                                                            <div>
                                                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                                                    {cardData.cardType === 'personal' ? 'Tagline / Slogan' : cardData.cardType === 'creator' ? 'Tagline (Handle)' : 'Company Motto'}
                                                                </label>
                                                                <input
                                                                    type="text"
                                                                    value={cardData.tagline || ''}
                                                                    onFocus={(e) => {
                                                                        setHasInteracted(true);
                                                                        const target = e.target;
                                                                        setTimeout(() => target.select(), 10);
                                                                    }}
                                                                    onChange={(e) => updateCardField('tagline', e.target.value)}
                                                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-medium bg-slate-50 focus:bg-white"
                                                                    placeholder={cardData.cardType === 'personal' ? "Your Slogan Here" : cardData.cardType === 'creator' ? "@username" : "Company Motto Here"}
                                                                />
                                                            </div>

                                                            {/* Website for Personal Cards - Moved to Optional */}
                                                            {cardData.cardType === 'personal' && (
                                                                <div>
                                                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                                                        Main Website
                                                                    </label>

                                                                    <div className="relative">
                                                                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                                                        <input
                                                                            type="text"
                                                                            value={cardData.website || ''}
                                                                            onFocus={(e) => {
                                                                                setHasInteracted(true);
                                                                                const target = e.target;
                                                                                setTimeout(() => target.select(), 10);
                                                                            }}
                                                                            onChange={(e) => {
                                                                                const val = e.target.value;
                                                                                setCardData(prev => ({
                                                                                    ...prev,
                                                                                    website: val,
                                                                                    websites: [val]
                                                                                }));
                                                                            }}
                                                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all font-medium bg-slate-50 focus:bg-white"
                                                                            placeholder="www.website.com"
                                                                        />
                                                                    </div>
                                                                </div>
                                                            )}







                                                            <div className="pt-4 border-t border-slate-100">
                                                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Social Profiles</label>
                                                                <div className="space-y-3">
                                                                    <div className="relative">
                                                                        <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-500" size={16} />
                                                                        <input
                                                                            type="text"
                                                                            value={cardData.socials?.instagram || ''}
                                                                            onFocus={(e) => {
                                                                                setHasInteracted(true);
                                                                                const target = e.target;
                                                                                setTimeout(() => target.select(), 10);
                                                                            }}
                                                                            onChange={(e) => updateSocial('instagram', e.target.value)}
                                                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-pink-100 focus:border-pink-400 outline-none transition-all bg-slate-50 focus:bg-white"
                                                                            placeholder="@_______"
                                                                        />
                                                                    </div>
                                                                    <div className="relative">
                                                                        <Facebook className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" size={16} />
                                                                        <input
                                                                            type="text"
                                                                            value={cardData.socials?.facebook || ''}
                                                                            onFocus={(e) => {
                                                                                setHasInteracted(true);
                                                                                const target = e.target;
                                                                                setTimeout(() => target.select(), 10);
                                                                            }}
                                                                            onChange={(e) => updateSocial('facebook', e.target.value)}
                                                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-blue-100 focus:border-blue-600 outline-none transition-all bg-slate-50 focus:bg-white"
                                                                            placeholder="fb.com/_______"
                                                                        />
                                                                    </div>
                                                                    <div className="relative">
                                                                        <Linkedin className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-700" size={16} />
                                                                        <input
                                                                            type="text"
                                                                            value={cardData.socials?.linkedin || ''}
                                                                            onFocus={(e) => {
                                                                                setHasInteracted(true);
                                                                                const target = e.target;
                                                                                setTimeout(() => target.select(), 10);
                                                                            }}
                                                                            onChange={(e) => updateSocial('linkedin', e.target.value)}
                                                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-blue-100 focus:border-blue-600 outline-none transition-all bg-slate-50 focus:bg-white"
                                                                            placeholder="linkedin.com/in/_______"
                                                                        />
                                                                    </div>
                                                                    <div className="relative">
                                                                        <Twitter className="absolute left-4 top-1/2 -translate-y-1/2 text-sky-500" size={16} />
                                                                        <input
                                                                            type="text"
                                                                            value={cardData.socials?.twitter || ''}
                                                                            onFocus={(e) => {
                                                                                setHasInteracted(true);
                                                                                const target = e.target;
                                                                                setTimeout(() => target.select(), 10);
                                                                            }}
                                                                            onChange={(e) => updateSocial('twitter', e.target.value)}
                                                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-sky-100 focus:border-sky-400 outline-none transition-all bg-slate-50 focus:bg-white"
                                                                            placeholder="@_______"
                                                                        />
                                                                    </div>
                                                                    <div className="relative">
                                                                        <div className="absolute left-4 top-1/2 -translate-y-1/2">
                                                                            <svg viewBox="0 0 24 24" width="16" height="16" fill="#25D366">
                                                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                                                            </svg>
                                                                        </div>
                                                                        <input
                                                                            type="text"
                                                                            value={cardData.socials?.whatsapp || ''}
                                                                            onFocus={(e) => {
                                                                                setHasInteracted(true);
                                                                                const target = e.target;
                                                                                setTimeout(() => target.select(), 10);
                                                                            }}
                                                                            onChange={(e) => updateSocial('whatsapp', e.target.value)}
                                                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-green-100 focus:border-green-400 outline-none transition-all bg-slate-50 focus:bg-white"
                                                                            placeholder="+__ (___) ___ - ____"
                                                                        />
                                                                    </div>
                                                                    {(cardData.cardType === 'personal') && (
                                                                        <div className="relative">
                                                                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-400">👻</div>
                                                                            <input
                                                                                type="text"
                                                                                value={cardData.socials?.snapchat || ''}
                                                                                onFocus={(e) => {
                                                                                    setHasInteracted(true);
                                                                                    const target = e.target;
                                                                                    setTimeout(() => target.select(), 10);
                                                                                }}
                                                                                onChange={(e) => updateSocial('snapchat', e.target.value)}
                                                                                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-yellow-100 focus:border-yellow-400 outline-none transition-all bg-slate-50 focus:bg-white"
                                                                                placeholder="@_______"
                                                                            />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}



                                        {activeSection === 'style' && (
                                            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Base Design</label>
                                                    <div className="grid grid-cols-2 gap-3">
                                                        {Object.entries(MATERIAL_PRESETS).map(([id, p]) => (
                                                            <button
                                                                key={id}
                                                                onClick={() => handleTemplateChange(id as CardTemplate)}
                                                                className={`px-3 py-3 rounded-xl text-xs font-bold transition-all border text-left flex items-center justify-between group ${internalTemplate === id
                                                                    ? 'bg-slate-900 text-white border-slate-900 shadow-lg ring-2 ring-slate-200'
                                                                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                                                    }`}
                                                            >
                                                                {p.label}
                                                                {internalTemplate === id && <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />}
                                                                {id === 'luxury_gold' && <div className="text-[12px] opacity-80">🏆</div>}
                                                                {id === 'holographic' && <div className="text-[12px] opacity-80">✨</div>}
                                                                {id === 'centurion' && <div className="text-[12px] opacity-80">👑</div>}
                                                                {id === 'eco_green' && <div className="text-[12px] opacity-80">🌿</div>}
                                                                {id === 'geometric_blue' && <div className="text-[12px] opacity-80">🔷</div>}
                                                                {id === 'silk' && <div className="text-[12px] opacity-80">🧣</div>}
                                                                {id === 'regal' && <div className="text-[12px] opacity-80">🦁</div>}
                                                                {id === 'zen_red' && <div className="text-[12px] opacity-80">🔴</div>}
                                                                {id === 'golden_tree' && <div className="text-[12px] opacity-80">🌳</div>}
                                                                {id === 'modern_orange' && <div className="text-[12px] opacity-80">🟧</div>}
                                                                {id === 'gold_wave' && <div className="text-[12px] opacity-80">🌊</div>}
                                                                {id === 'neon_forest' && <div className="text-[12px] opacity-80">🔋</div>}
                                                                {id === 'azure_shift' && <div className="text-[12px] opacity-80">🌌</div>}
                                                                {id === 'crimson_wave' && <div className="text-[12px] opacity-80">🌺</div>}
                                                                {id === 'obsidian_gold' && <div className="text-[12px] opacity-80">⚔️</div>}
                                                                {id === 'royal_purple' && <div className="text-[12px] opacity-80">🍇</div>}
                                                                {id === 'iron_shield' && <div className="text-[12px] opacity-80">🛡️</div>}
                                                                {id === 'teal_gold' && <div className="text-[12px] opacity-80">🧵</div>}
                                                                {id === 'glass_shield' && <div className="text-[12px] opacity-80">🧊</div>}
                                                                {id === 'vintage_gold' && <div className="text-[12px] opacity-80">📜</div>}
                                                                {id === 'carbon_red' && <div className="text-[12px] opacity-80">🏎️</div>}
                                                                {id === 'teal_hex' && <div className="text-[12px] opacity-80">💎</div>}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>



                                                <div>
                                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Accent Color</label>

                                                    <div className="space-y-4">
                                                        {/* Hue Slider */}
                                                        <div className="relative h-10 w-full rounded-2xl overflow-hidden shadow-sm border border-slate-200 group">
                                                            <div
                                                                className="absolute inset-0 w-full h-full"
                                                                style={{
                                                                    background: 'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)'
                                                                }}
                                                            />
                                                            <input
                                                                type="range"
                                                                min="0"
                                                                max="360"
                                                                defaultValue="0"
                                                                onChange={(e) => {
                                                                    // Optional: Could update a local ref here for smoother UI feedback if we built a custom thumb
                                                                }}
                                                                onMouseUp={(e) => {
                                                                    const hue = (e.target as HTMLInputElement).value;
                                                                    updateAccentColor(`hsl(${hue}, 100%, 50%)`);
                                                                }}
                                                                onTouchEnd={(e) => {
                                                                    const hue = (e.currentTarget as HTMLInputElement).value;
                                                                    updateAccentColor(`hsl(${hue}, 100%, 50%)`);
                                                                }}
                                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                                title="Slide to choose color"
                                                            />
                                                            {/* Selection Indicator Overlay */}
                                                            {customAccent && customAccent.startsWith('hsl') && (
                                                                <div className="pointer-events-none absolute inset-0 flex items-center px-2">
                                                                    <div className="h-6 w-6 rounded-full border-2 border-white shadow-xl transition-all duration-300 ease-out" style={{ backgroundColor: customAccent, marginLeft: `calc(${customAccent.match(/hsl\((\d+)/)?.[1] || 0}% / 3.6 - 12px)` }} />
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Presets & Reset */}
                                                        <div className="flex flex-wrap gap-2 items-center">
                                                            {/* Reset Button */}
                                                            <button
                                                                onClick={() => updateAccentColor('')}
                                                                className={`h-9 px-3 rounded-lg border flex items-center gap-2 text-xs font-bold transition-all ${!customAccent
                                                                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-default'
                                                                    : 'bg-white text-slate-600 border-slate-200 hover:border-red-300 hover:text-red-500 hover:bg-red-50'
                                                                    }`}
                                                                title="Reset to Template Default"
                                                            >
                                                                <RotateCcw size={14} />
                                                                Default
                                                            </button>

                                                            <div className="w-px h-6 bg-slate-200 mx-1" />

                                                            {/* Curated Presets */}
                                                            {['#2563eb', '#16a34a', '#dc2626', '#d97706', '#7c3aed', '#db2777'].map(color => (
                                                                <button
                                                                    key={color}
                                                                    onClick={() => updateAccentColor(color)}
                                                                    className={`w-9 h-9 rounded-full transition-all flex items-center justify-center border-2 ${customAccent === color
                                                                        ? 'border-white ring-2 ring-slate-900 shadow-md scale-110'
                                                                        : 'border-transparent hover:scale-110 hover:shadow-sm'
                                                                        }`}
                                                                    style={{ backgroundColor: color }}
                                                                >
                                                                    {customAccent === color && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Save Action */}
                                        {onSave && (
                                            <div className="pt-6 mt-6 border-t border-slate-200">
                                                <button
                                                    onClick={() => onSave(cardData)}
                                                    className="w-full py-3 bg-black text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors shadow-lg"
                                                >
                                                    <Save size={18} />
                                                    Save Design
                                                </button>
                                            </div>
                                        )}

                                        {/* Spacer specifically for scrolling */}
                                        <div className="h-20" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
            </div>

            {/* Hidden Export Container - Renders CardFace directly for png export */}
            <div
                ref={exportContainerRef}
                style={{
                    backgroundColor: 'transparent',
                    position: 'fixed',
                    left: '0px',
                    top: '0px',
                    opacity: 0, // Invisible to user, but painted by browser
                    zIndex: -9999,
                    width: '1400px',
                    height: '840px',
                    padding: '24px', // Calculated margin for precise border match
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    pointerEvents: 'none',
                }
                }
            >
                <div style={{ width: '100%', height: '100%', borderRadius: '20px', overflow: 'hidden' }}>
                    <CardFace
                        data={cardData}
                        template={template}
                        customAccent={customAccent}
                        hasInteracted={hasInteracted}
                    />
                </div>
            </div>
        </div>
    );
}
