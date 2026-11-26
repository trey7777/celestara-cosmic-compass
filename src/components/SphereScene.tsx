import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import { CanvasTexture, Color, SRGBColorSpace, DoubleSide, type Group } from "three";

function surface(id: string, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new CanvasTexture(canvas);
  const base = new Color(color);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 512; x++) {
      const noise = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const grain = noise - Math.floor(noise);
      const bands = id === "jupiter" || id === "saturn" ? Math.sin(y * 0.19 + Math.sin(x * 0.016) * 0.6) * 0.18 : Math.sin(x * 0.03) * Math.cos(y * 0.05) * 0.12;
      ctx.fillStyle = base.clone().multiplyScalar(0.65 + grain * 0.25 + bands).getStyle();
      ctx.fillRect(x, y, 1, 1);
    }
  }
  if (id === "moon" || id === "mercury") {
    for (let i = 0; i < 40; i++) {
      const x = (i * 137) % 512, y = (i * 73) % 256, r = 3 + i % 14;
      ctx.strokeStyle = base.clone().multiplyScalar(0.45).getStyle();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    }
  }
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace;
  return texture;
}

function Realm({ id, color, gold, paused, ready }: { id: string; color: string; gold: string; paused: boolean; ready: () => void }) {
  const world = useRef<Group>(null);
  const rendered = useRef(false);
  const texture = useMemo(() => surface(id, color), [id, color]);
  useEffect(() => () => texture.dispose(), [texture]);
  useFrame((_, delta) => {
    if (!rendered.current) { rendered.current = true; ready(); }
    if (world.current && !paused) world.current.rotation.y += Math.min(delta, 0.05) * 0.12;
  });
  const rings = id === "saturn" ? 7 : id === "venus" ? 3 : id === "sun" ? 4 : 1;
  return <group ref={world}>
    <mesh><sphereGeometry args={[1.25, 48, 32]} /><meshStandardMaterial map={texture} color={color} roughness={id === "sun" ? 0.45 : 0.85} emissive={color} emissiveIntensity={id === "sun" ? 0.45 : 0.03} /></mesh>
    {Array.from({ length: rings }, (_, i) => <mesh key={i} rotation={id === "saturn" ? [-1.15, 0.15, 0.15] : [0.6 + i * 0.7, i * 0.5, 0.4]}>
      <torusGeometry args={[1.8 + i * 0.12, id === "saturn" ? 0.035 : 0.016, 8, 100]} /><meshStandardMaterial color={gold} metalness={0.65} roughness={0.35} />
    </mesh>)}
    {id === "moon" && <mesh position={[0, -1.55, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[5, 80]} /><meshStandardMaterial color={color} metalness={0.95} roughness={0.25} transparent opacity={0.24} side={DoubleSide} /></mesh>}
    {Array.from({ length: id === "mars" ? 12 : 8 }, (_, i) => {
      const a = i / (id === "mars" ? 12 : 8) * Math.PI * 2;
      return <group key={i} position={[Math.cos(a) * 2.65, Math.sin(i * 2) * 0.55, Math.sin(a) * 2.65]} rotation={[0, -a, id === "mars" ? 0.6 : 0]}>
        <mesh>
          {id === "mercury" ? <octahedronGeometry args={[0.24]} /> : id === "mars" ? <tetrahedronGeometry args={[0.38]} /> : <boxGeometry args={[0.12, id === "jupiter" ? 1.3 : 0.55, 0.12]} />}
          <meshStandardMaterial color={gold} metalness={0.8} roughness={0.3} />
        </mesh>
        {id === "jupiter" && <mesh position={[0, 0.7, 0]}><boxGeometry args={[0.5, 0.08, 0.22]} /><meshStandardMaterial color={gold} metalness={0.7} roughness={0.4} /></mesh>}
      </group>;
    })}
  </group>;
}

export default function SphereScene({ id, color, paused }: { id: string; color: string; paused: boolean }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [gold, setGold] = useState(color);
  useEffect(() => {
    const swatch = document.createElement("canvas");
    swatch.width = 1; swatch.height = 1;
    const ctx = swatch.getContext("2d");
    if (ctx) {
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--gold").trim();
      ctx.fillRect(0, 0, 1, 1);
      const pixel = ctx.getImageData(0, 0, 1, 1).data;
      setGold(`rgb(${pixel[0] ?? 0}, ${pixel[1] ?? 0}, ${pixel[2] ?? 0})`);
    }
    if (wrapper.current) delete wrapper.current.dataset['sceneReady'];
  }, [id]);
  return <div ref={wrapper} className="h-full w-full" aria-label={`${id} fictional realm`}>
    <Canvas camera={{ position: [0, 2.2, 7.5], fov: 43 }} dpr={[1, 1.5]}>
      <ambientLight intensity={0.7} /><directionalLight position={[3, 4, 5]} intensity={2.5} />
      <Environment><Lightformer intensity={2} position={[0, 5, -3]} scale={[10, 10, 1]} /><Lightformer intensity={1.5} color={color} position={[-4, 1, 0]} rotation-y={Math.PI / 2} scale={[8, 8, 1]} /></Environment>
      <Realm key={id} id={id} color={color} gold={gold} paused={paused} ready={() => { if (wrapper.current) wrapper.current.dataset['sceneReady'] = "1"; }} />
      <OrbitControls enablePan={false} minDistance={5} maxDistance={10} maxPolarAngle={Math.PI * 0.7} />
    </Canvas>
  </div>;
}