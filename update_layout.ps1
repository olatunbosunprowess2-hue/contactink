$file = "src/components/studio/CardStudio.tsx"
$lines = Get-Content $file
$newContent = @"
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
                                                    background: `${accentColor}10`, // Subtle tint
                                                    border: `2px solid ${accentColor}`,
                                                    color: accentColor,
                                                    fontSize: '24px',
                                                    fontWeight: 700
                                                }}>
                                                    {skill}
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Contact Info Block */}
                                    {(ghost.email || ghost.phone || ghost.address) && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '26px', fontWeight: 600, marginTop: '10px', opacity: 0.9 }}>
                                            {ghost.email && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <span style={{ opacity: 0.6 }}>Email:</span>
                                                    {ghost.email}
                                                </div>
                                            )}
                                            {ghost.phone && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <span style={{ opacity: 0.6 }}>Phone:</span>
                                                    {ghost.phone}
                                                </div>
                                            )}
                                            {ghost.address && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <span style={{ opacity: 0.6 }}>Address:</span>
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
                                        background: `${preset.baseColor}90`, // Slight background for contrast if needed
                                        padding: '10px 30px',
                                        borderRadius: '100px',
                                        // backdropFilter: 'blur(4px)' // Optional, might be tricky with image export
                                    }}>
                                        <Globe size={32} /> {ghost.website.replace(/^https?:\/\//, '')}
                                    </div>
                                </div>
                            )}

                        </div>
                    );
"@

# Array indices are 0-based
# Line 1417 is index 1416
# Line 1566 is index 1565

# We want 0..(1417-2) = 0..1415
# Then new content
# Then (1566)..end = 1566..end

$pre = $lines[0..1415]
$post = $lines[1566..($lines.Count - 1)]

$final = $pre + $newContent + $post
$final | Set-Content $file -Encoding utf8
Write-Host "Replacement Complete"
