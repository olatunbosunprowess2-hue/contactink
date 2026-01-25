import { api } from '@/lib/api';
import PublicProfileView from '@/components/public/PublicProfileView';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';

type Props = {
    params: Promise<{ slug: string }>
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    console.log('[Meta] Checking env:', process.env.NEXT_PUBLIC_SUPABASE_URL?.slice(0, 10));
    const { data: profile } = await api.getProfileBySlug(slug);
    if (!profile) return { title: 'Profile Not Found' };

    return {
        title: `${profile.title} | ContactInk`,
        description: profile.bio || 'Check out my digital identity.',
    };
}

export default async function PublicProfilePage({ params }: Props) {
    const { slug } = await params;
    const { data: profile, error } = await api.getProfileBySlug(slug);

    if (error || !profile) {
        return (
            <div className="min-h-screen bg-black text-white p-10 font-mono">
                <h1 className="text-red-500 text-2xl font-bold mb-4">Debug Error: Profile Not Found</h1>
                <div className="bg-zinc-900 p-6 rounded-xl space-y-4">
                    <p><strong>Slug Requested:</strong> {params.slug}</p>
                    <p><strong>Env Var Check:</strong> {process.env.NEXT_PUBLIC_SUPABASE_URL ? "Defined (Start: " + process.env.NEXT_PUBLIC_SUPABASE_URL.slice(0, 8) + ")" : "MISSING"}</p>
                    <div className="border-t border-zinc-700 pt-4 mt-4">
                        <h2 className="text-lg font-bold text-zinc-400">Supabase Error:</h2>
                        <pre className="text-xs text-red-400 whitespace-pre-wrap mt-2">
                            {JSON.stringify(error, null, 2)}
                        </pre>
                    </div>
                </div>
            </div>
        );
    }

    return <PublicProfileView profile={profile} />;
}
