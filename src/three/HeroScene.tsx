"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
import { Studio } from "./Studio";
import { SuitModel } from "./SuitModel";
import type { SuitSpec } from "./suit";

const HERO_SPEC: SuitSpec = { type: "suit", color: "#1d2a4f", tie: "#7a1f2b" };

type R = React.RefObject<number>;

function HeroSuit({ color, progress, intro }: { color: string; progress: R; intro: R }) {
  const g = useRef<THREE.Group>(null);
  const { camera, pointer, size } = useThree();
  const look = useRef(new THREE.Vector3(0, 0.36, 0));
  useFrame((state, dt) => {
    const p = progress.current ?? 0;
    const k = intro.current ?? 1;
    const t = state.clock.elapsedTime;
    if (g.current) {
      const targetY = (1 - k) * -2.6 + Math.sin(t * 0.35) * 0.22 + pointer.x * 0.45 + p * 1.1;
      g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, targetY, 3, dt);
      g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, -pointer.y * 0.06, 3, dt);
      g.current.position.y = (1 - k) * 1.2 + Math.sin(t * 0.8) * 0.008;
    }
    // on scroll the camera dollies in towards the lapel
    const fit = Math.max(1, Math.pow(1.1 / (size.width / size.height), 0.6));
    const z = THREE.MathUtils.lerp(3.15, 1.85, p) * fit;
    const y = THREE.MathUtils.lerp(0.3, 0.46, p);
    const x = THREE.MathUtils.lerp(0, 0.22, p);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, x, 4, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, y + 0.02, 4, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, z, 4, dt);
    look.current.set(x, y, 0);
    camera.lookAt(look.current);
  });
  return (
    <group ref={g}>
      <SuitModel spec={HERO_SPEC} color={color} />
    </group>
  );
}

export default function HeroScene({ color, progress, intro }: { color: string; progress: R; intro: R }) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.88 }}
      camera={{ position: [0, 0.32, 3.15], fov: 26 }}
    >
      <Studio />
      <HeroSuit color={color} progress={progress} intro={intro} />
      <ContactShadows position={[0, -0.16, 0]} opacity={0.6} scale={3} blur={2.6} far={1.2} color="#000000" />
    </Canvas>
  );
}
