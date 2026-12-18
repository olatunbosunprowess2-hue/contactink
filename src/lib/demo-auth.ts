import { isSupabaseConfigured } from '@/lib/supabase/client';

// Demo mode: when Supabase env vars are absent (portfolio deploy), accounts
// live in this browser so signup, signin, onboarding and dashboard all work
// end to end. With real Supabase credentials configured, none of this runs.
export const isDemoMode = !isSupabaseConfigured;

export interface DemoUser { id: string; email: string; fullName: string; username: string; passwordHash: string; }
const USER_KEY = 'contactink_demo_user';
const PROFILES_KEY = 'contactink_demo_profiles';

function hash(s: string) { let h = 0; for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; } return String(h); }

export function getDemoUser(): DemoUser | null {
    try { const raw = localStorage.getItem(USER_KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
}

export function demoSignUp(email: string, password: string, fullName: string, username: string): DemoUser {
    const existing = getDemoUser();
    if (existing && existing.email.toLowerCase() === email.toLowerCase()) throw new Error('User already exists. Please Sign In instead.');
    const user: DemoUser = { id: 'demo-' + Date.now(), email, fullName, username, passwordHash: hash(password) };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
}

export function demoSignIn(email: string, password: string): DemoUser {
    const user = getDemoUser();
    if (!user || user.email.toLowerCase() !== email.toLowerCase() || user.passwordHash !== hash(password)) {
        throw new Error('No demo account found for that email and password on this device. Create an account first.');
    }
    return user;
}

export function saveDemoProfiles(profiles: unknown[]) { localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles)); }
export function getDemoProfiles(): any[] { try { return JSON.parse(localStorage.getItem(PROFILES_KEY) || '[]'); } catch { return []; } }
