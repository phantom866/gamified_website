import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

const ParticleField = () => {
  const pointsRef = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.05;
      pointsRef.current.rotation.x = state.clock.getElapsedTime() * 0.02;
    }
  });

  return (
    <Stars ref={pointsRef} radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
  );
};

const GridFloor = () => {
  return (
    <gridHelper args={[100, 100, '#00F5D4', '#00F5D4']} position={[0, -5, 0]} material-opacity={0.1} material-transparent />
  );
};

const BackgroundAnimation = ({ isOnboarding }: { isOnboarding: boolean }) => {
  return (
    <div className="w-full h-full bg-base">
      <Canvas camera={{ position: [0, 0, 15], fov: 60 }}>
        <fog attach="fog" args={['#0A0F1E', 10, 40]} />
        <ambientLight intensity={0.2} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <ParticleField />
        {!isOnboarding && <GridFloor />}
      </Canvas>
    </div>
  );
};

export default BackgroundAnimation;
