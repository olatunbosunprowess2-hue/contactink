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

    if (error || !profile) notFound();

    return <PublicProfileView profile={profile} />;
}
