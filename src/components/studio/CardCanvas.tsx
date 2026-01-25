'use client';

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, ContactShadows } from '@react-three/drei';
import DigitalCard from './DigitalCard';

interface CardCanvasProps {
    profile: any;
    design: any;
}

export default function CardCanvas({ profile, design }: CardCanvasProps) {
    return (
        <div className="w-full h-full min-h-[500px] bg-zinc-900/50 rounded-3xl overflow-hidden relative">
            <Canvas>
                <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={50} />

                <ambientLight intensity={0.5} />
                <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />

                <group position={[0, 0, 0]}>
                    <DigitalCard profile={profile} design={design} />
                </group>

                {/* Stylish Environment */}
                <Environment preset="city" />

                {/* Shadows for grounding */}
                <ContactShadows position={[0, -2, 0]} opacity={0.5} scale={10} blur={2.5} far={4.5} />

                <OrbitControls
                    enableZoom={true}
                    minDistance={3}
                    maxDistance={10}
                    autoRotate={true}
                    autoRotateSpeed={2}
                />
            </Canvas>

            <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur text-white text-xs px-2 py-1 rounded">
                Interactive 3D Preview
            </div>
        </div>
    );
}
