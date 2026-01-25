'use client';

import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text, Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';

interface DigitalCardProps {
    profile: any;
    design: any;
}

export default function DigitalCard({ profile, design }: DigitalCardProps) {
    const mesh = useRef<THREE.Mesh>(null);
    const [hovered, setHover] = useState(false);

    // Floating animation
    useFrame((state) => {
        if (!mesh.current) return;
        const t = state.clock.getElapsedTime();
        mesh.current.position.y = Math.sin(t / 1.5) / 10; // Gentle float
        mesh.current.rotation.y += 0.002; // Slow perpetual spin
    });

    const cardColor = design?.color || profile?.theme_color || '#1e3a8a';

    return (
        <group>
            <RoundedBox
                ref={mesh}
                args={[3, 1.8, 0.1]} // Credit card proportions
                radius={0.1}
                smoothness={4}
                scale={hovered ? 1.05 : 1}
                onPointerOver={() => setHover(true)}
                onPointerOut={() => setHover(false)}
            >
                {/* Material */}
                <meshStandardMaterial
                    color={cardColor}
                    roughness={0.3}
                    metalness={0.8}
                />

                {/* Front Info (Using HTML for crisp text, or 3D Text) */}
                {/* For true 3D feel, let's use 3D Text sparingly or Texture */}
                <group position={[0, 0, 0.06]}>
                    <Text
                        position={[-1.2, 0.5, 0]}
                        fontSize={0.2}
                        color="white"
                        anchorX="left"
                    >
                        {profile?.title || "My Card"}
                    </Text>
                    <Text
                        position={[-1.2, 0.2, 0]}
                        fontSize={0.1}
                        color="#ccc"
                        anchorX="left"
                    >
                        @{profile?.slug}
                    </Text>

                    {/* Chip Simulation */}
                    <mesh position={[-1.1, -0.3, 0]}>
                        <planeGeometry args={[0.4, 0.3]} />
                        <meshStandardMaterial color="#d4af37" metalness={1} roughness={0.3} />
                    </mesh>
                </group>

                {/* Back side - Logo */}
                <group rotation={[0, Math.PI, 0]} position={[0, 0, 0.06]}>
                    <Text position={[0, 0, 0]} fontSize={0.3} color="white">
                        ContactInk
                    </Text>
                </group>
            </RoundedBox>
        </group>
    );
}
