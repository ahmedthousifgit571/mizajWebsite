"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { Studio } from "./Studio";
import { chromeMaterial, fabricMaterial, type Weave } from "./fabric";

const W = 36, H = 44, SIZE_X = 1.35, SIZE_Y = 1.75, GATHER = 0.72;

/** Verlet cloth pinned to a rod. The pointer pushes the fabric like a hand brushing it. */
function Cloth({ color, weave }: { color: string; weave: Weave }) {
  const { pointer, camera } = useThree();
  const geo = useMemo(() => new THREE.PlaneGeometry(SIZE_X, SIZE_Y, W - 1, H - 1), []);
  const mat = useMemo(() => {
    const m = fabricMaterial(color, weave, 6);
    m.side = THREE.DoubleSide;
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weave]);
  useEffect(() => {
    const c = new THREE.Color(color);
    gsap.to(mat.color, { r: c.r, g: c.g, b: c.b, duration: 1, ease: "power2.inOut" });
    const s = c.clone().lerp(new THREE.Color("#fff"), weave === "velvet" ? 0.45 : 0.25);
    gsap.to(mat.sheenColor, { r: s.r, g: s.g, b: s.b, duration: 1 });
  }, [color, mat, weave]);
  const sim = useMemo(() => {
    const n = W * H;
    const pos = new Float32Array(n * 3), prev = new Float32Array(n * 3), pin = new Uint8Array(n);
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const k = j * W + i;
        // the top edge is gathered on the rod, so the cloth falls in soft folds like a curtain
        const fx = (i / (W - 1) - 0.5) * SIZE_X;
        pos[k * 3] = fx * GATHER;
        pos[k * 3 + 1] = SIZE_Y / 2 - (j / (H - 1)) * SIZE_Y;
        pos[k * 3 + 2] = Math.sin((i / (W - 1)) * Math.PI * 7) * 0.05;
        if (j === 0) pin[k] = 1;
      }
    prev.set(pos);
    return { pos, prev, pin, rx: SIZE_X / (W - 1), ry: SIZE_Y / (H - 1) };
  }, []);
  const hand = useRef(new THREE.Vector3());
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.05), []);

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30);
    const { pos, prev, pin, rx, ry } = sim;
    const t = state.clock.elapsedTime;
    ray.setFromCamera(pointer, camera);
    ray.ray.intersectPlane(plane, hand.current);
    const g = -9.8 * dt * dt;
    const n = W * H;
    for (let k = 0; k < n; k++) {
      if (pin[k]) continue;
      const i = k * 3;
      const vx = (pos[i] - prev[i]) * 0.985, vy = (pos[i + 1] - prev[i + 1]) * 0.985, vz = (pos[i + 2] - prev[i + 2]) * 0.985;
      prev[i] = pos[i]; prev[i + 1] = pos[i + 1]; prev[i + 2] = pos[i + 2];
      const wind = (Math.sin(t * 0.9 + pos[i + 1] * 2 + pos[i] * 1.5) * 0.5 + 0.5) * 0.00022;
      pos[i] += vx; pos[i + 1] += vy + g; pos[i + 2] += vz + wind;
      // the hand pushes the cloth back
      const dx = pos[i] - hand.current.x, dy = pos[i + 1] - hand.current.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 0.05) {
        const f = (0.05 - d2) * 0.35;
        pos[i + 2] -= f;
        pos[i] += dx * f * 0.6;
      }
    }
    const solve = (a: number, b: number, rest: number) => {
      const ia = a * 3, ib = b * 3;
      const dx = pos[ib] - pos[ia], dy = pos[ib + 1] - pos[ia + 1], dz = pos[ib + 2] - pos[ia + 2];
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
      const diff = (d - rest) / d;
      const wa = pin[a] ? 0 : pin[b] ? 1 : 0.5, wb = pin[b] ? 0 : pin[a] ? 1 : 0.5;
      pos[ia] += dx * diff * wa; pos[ia + 1] += dy * diff * wa; pos[ia + 2] += dz * diff * wa;
      pos[ib] -= dx * diff * wb; pos[ib + 1] -= dy * diff * wb; pos[ib + 2] -= dz * diff * wb;
    };
    for (let it = 0; it < 4; it++) {
      for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
          const k = j * W + i;
          if (i < W - 1) solve(k, k + 1, rx);
          if (j < H - 1) solve(k, k + W, ry);
        }
    }
    const attr = geo.getAttribute("position") as THREE.BufferAttribute;
    (attr.array as Float32Array).set(pos);
    attr.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}

export default function ClothScene({ color, weave }: { color: string; weave: Weave }) {
  const chrome = useMemo(() => chromeMaterial(), []);
  return (
    <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }} camera={{ position: [0.35, 0.1, 3.7], fov: 36 }}>
      <Studio warm intensity={1.1} />
      <Cloth color={color} weave={weave} />
      <mesh material={chrome} position={[0, SIZE_Y / 2 + 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, SIZE_X * GATHER + 0.5, 24]} />
      </mesh>
    </Canvas>
  );
}
