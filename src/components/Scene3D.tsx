'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

// ── Star field ──────────────────────────────────────────────────────────────
function StarField({ count = 2000 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null!);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 20;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.x -= delta * 0.008;
      ref.current.rotation.y -= delta * 0.005;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#00F5FF"
        size={0.018}
        sizeAttenuation
        depthWrite={false}
        opacity={0.55}
      />
    </Points>
  );
}

// ── Blockchain nodes ─────────────────────────────────────────────────────────
function BlockchainNodes() {
  const groupRef = useRef<THREE.Group>(null!);
  const nodes = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => ({
      pos: [
        Math.sin((i / 14) * Math.PI * 2) * 4 + (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 4,
        Math.cos((i / 14) * Math.PI * 2) * 4 + (Math.random() - 0.5) * 2,
      ] as [number, number, number],
      phase: Math.random() * Math.PI * 2,
    }));
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.06;
    }
  });

  return (
    <group ref={groupRef}>
      {nodes.map((n, i) => (
        <NodeMesh key={i} position={n.pos} phase={n.phase} />
      ))}
    </group>
  );
}

function NodeMesh({ position, phase }: { position: [number, number, number]; phase: number }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8 + phase) * 0.15;
      const s = 0.85 + 0.15 * Math.sin(state.clock.elapsedTime * 1.2 + phase);
      meshRef.current.scale.setScalar(s);
    }
  });
  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[0.12, 0.12, 0.12]} />
      <meshBasicMaterial color="#8A2EFF" transparent opacity={0.7} />
    </mesh>
  );
}

// ── Neural pathways ──────────────────────────────────────────────────────────
function NeuralRings() {
  const groupRef = useRef<THREE.Group>(null!);
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.z = state.clock.elapsedTime * 0.04;
      groupRef.current.rotation.x = state.clock.elapsedTime * 0.025;
    }
  });
  return (
    <group ref={groupRef}>
      {[3.5, 5, 6.5].map((r, i) => (
        <mesh key={i} rotation={[Math.PI / 2 + i * 0.4, 0, i * 0.6]}>
          <torusGeometry args={[r, 0.008, 4, 64]} />
          <meshBasicMaterial
            color={i === 0 ? '#00F5FF' : i === 1 ? '#8A2EFF' : '#FF00AA'}
            transparent
            opacity={0.12 + i * 0.04}
          />
        </mesh>
      ))}
    </group>
  );
}

// ── Nebula particles ─────────────────────────────────────────────────────────
function Nebula() {
  const ref = useRef<THREE.Points>(null!);
  const { positions, colors } = useMemo(() => {
    const count = 600;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      [0, 0.96, 1],       // cyan
      [0.54, 0.18, 1],    // violet
      [1, 0, 0.67],       // pink
      [0, 1, 0.67],       // mint
    ];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const r = 3 + Math.random() * 4;
      pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i * 3]     = c[0];
      col[i * 3 + 1] = c[1];
      col[i * 3 + 2] = c[2];
    }
    return { positions: pos, colors: col };
  }, []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.03;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        vertexColors
        size={0.04}
        sizeAttenuation
        depthWrite={false}
        opacity={0.4}
      />
    </Points>
  );
}

// ── Main export ──────────────────────────────────────────────────────────────
export default function Scene3D() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <StarField count={1800} />
        <BlockchainNodes />
        <NeuralRings />
        <Nebula />
      </Canvas>
    </div>
  );
}
