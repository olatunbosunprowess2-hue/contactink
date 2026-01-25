
const { createClient } = require('@supabase/supabase-js');

// Load env vars manually for the script since we aren't in Next.js context
const url = 'https://htnftyfmdwigbavuprug.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0bmZ0eWZtZHdpZ2JhdnVwcnVnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkyNjc3MjEsImV4cCI6MjA4NDg0MzcyMX0.oVssSQw0xwV0xocyXIzSASlkUW7Ghm1tnnSH2SHXbzg';

const supabase = createClient(url, key);

async function check() {
    console.log("Checking Public Access to profiles...");

    // 1. Try to fetch ALL profiles (checking RLS)
    const { data: profiles, error } = await supabase
        .from('contact_profiles')
        .select('title, slug, is_active, type');

    if (error) {
        console.error("ERROR Fetching profiles:", error);
    } else {
        console.log("SUCCESS. Found profiles:", profiles.length);
        profiles.forEach(p => {
            console.log(` - [${p.is_active ? 'ACTIVE' : 'INACTIVE'}] ${p.title} (Slug: ${p.slug})`);
        });
    }

    // 2. Try fetching a specific known one if any exist
    if (profiles && profiles.length > 0) {
        const testSlug = profiles[0].slug;
        console.log(`\nTesting fetch by slug: '${testSlug}'...`);
        const { data: single, error: singleError } = await supabase
            .from('contact_profiles')
            .select('*')
            .eq('slug', testSlug)
            .eq('is_active', true)
            .single();

        if (singleError) console.error("Single fetch failed:", singleError);
        else console.log("Single fetch SUCCESS:", single.title);
    }
}

check();
