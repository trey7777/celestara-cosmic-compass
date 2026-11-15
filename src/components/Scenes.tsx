import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, Float } from "@react-three/drei";
import { useRef } from "react";
import type * as THREE from "three";
import type { Character } from "@/lib/game";

function Explorer({ c }: { c: Character }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (g.current) g.current.rotation.y += Math.min(d, 0.05) * 0.4; });
  const w = c.body === "Broad" ? 0.42 : c.body === "Slim" ? 0.3 : 0.36;
  return (
    <group ref={g} position={[0, -1, 0]}>
      <mesh position={[0, 0.9, 0]}><capsuleGeometry args={[w, 0.9, 8, 16]} /><meshStandardMaterial color={c.suit} metalness={0.6} roughness={0.35} /></mesh>
      <mesh position={[0, 1.15, w * 0.9]}><boxGeometry args={[0.28, 0.2, 0.05]} /><meshStandardMaterial color={c.accent} emissive={c.accent} emissiveIntensity={0.8} /></mesh>
      <mesh position={[0, 1.95, 0]}><sphereGeometry args={[0.26, 32, 32]} /><meshStandardMaterial color={c.skin} roughness={0.7} /></mesh>
      {c.hair !== "Shaved" && <mesh position={[0, c.hair === "Long" ? 1.98 : 2.05, -0.03]} scale={[1, c.hair === "Long" ? 1.1 : 0.7, 1]}><sphereGeometry args={[0.28, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#1c1612" /></mesh>}
      <mesh position={[0, 1.95, 0]}><sphereGeometry args={[0.36, 32, 32]} /><meshPhysicalMaterial transmission={0.9} roughness={0.05} thickness={0.1} transparent opacity={0.35} color={c.accent} /></mesh>
      <mesh position={[0, 1.6, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.32, 0.04, 12, 32]} /><meshStandardMaterial color={c.accent} metalness={0.9} roughness={0.2} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * (w + 0.12), 0.95, 0]} rotation={[0, 0, s * 0.15]}><capsuleGeometry args={[0.1, 0.7, 6, 12]} /><meshStandardMaterial color={c.suit} metalness={0.6} roughness={0.35} /></mesh>)}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.6, 0.65, 64]} /><meshBasicMaterial color={c.accent} /></mesh>
    </group>
  );
}

export function AvatarCanvas({ c }: { c: Character }) {
  return (
    <Canvas camera={{ position: [0, 0.6, 4], fov: 40 }} dpr={[1, 2]}>
      <ambientLight intensity={0.4} /><directionalLight position={[3, 4, 2]} intensity={1.6} /><pointLight position={[-3, 1, -2]} color="#7fd8e8" intensity={8} />
      <Stars radius={60} depth={30} count={1500} factor={3} fade />
      <Explorer c={c} />
      <OrbitControls enablePan={false} minDistance={2.5} maxDistance={6} />
    </Canvas>
  );
}

function Orb({ color, ringed }: { color: string; ringed: boolean }) {
  const m = useRef<THREE.Mesh>(null);
  useFrame((_, d) => { if (m.current) m.current.rotation.y += Math.min(d, 0.05) * 0.15; });
  return (
    <group>
      <mesh ref={m}><icosahedronGeometry args={[1.4, 6]} /><meshStandardMaterial color={color} roughness={0.8} metalness={0.2} flatShading /></mesh>
      {ringed && <mesh rotation={[1.2, 0, 0.3]}><ringGeometry args={[1.9, 2.8, 96]} /><meshStandardMaterial color={color} transparent opacity={0.45} side={2} /></mesh>}
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return <Float key={i} speed={1 + (i % 3)} floatIntensity={0.6}><mesh position={[Math.cos(a) * 3.3, Math.sin(i) * 0.8, Math.sin(a) * 3.3]} rotation={[i, i * 2, 0]}><boxGeometry args={[0.12, 0.5 + (i % 3) * 0.3, 0.12]} /><meshStandardMaterial color="#d8c48a" metalness={0.8} roughness={0.3} emissive="#d8c48a" emissiveIntensity={0.15} /></mesh></Float>;
      })}
    </group>
  );
}

export function SphereCanvas({ color, ringed }: { color: string; ringed: boolean }) {
  return (
    <Canvas camera={{ position: [0, 1.2, 6.5], fov: 45 }} dpr={[1, 2]}>
      <ambientLight intensity={0.25} /><directionalLight position={[5, 3, 4]} intensity={2.2} /><pointLight position={[-4, -2, -3]} color={color} intensity={20} />
      <Stars radius={80} depth={40} count={2500} factor={3} fade />
      <Orb color={color} ringed={ringed} />
      <OrbitControls enablePan={false} minDistance={4} maxDistance={10} autoRotate autoRotateSpeed={0.3} />
    </Canvas>
  );
}
