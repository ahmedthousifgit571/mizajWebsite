"use client";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Studio } from "./Studio";
import { SuitModel } from "./SuitModel";
import { HOOK_TOP } from "./suit";
import { chromeMaterial } from "./fabric";
import { PRODUCTS } from "@/lib/products";

export const GAP = 0.86;
const RAIL_Y = 1.02;
const BASE_BG = new THREE.Color("#0b0c10");

export interface RailControl {
  progress: number; // 0..1 along the rail (from page scroll)
  velocity: number; // for garment sway
  focus: number; // focused index or -1
  spin: number; // extra rotation for the focused garment (drag)
  turned: boolean; // show backs (keyboard / touch toggle)
  hovered: number;
  moved: boolean;
}

function Garment({ i, ctl, onPick, color }: { i: number; ctl: React.RefObject<RailControl>; onPick: (i: number) => void; color?: string }) {
  const p = PRODUCTS[i];
  const pivot = useRef<THREE.Group>(null);
  const turn = useRef<THREE.Group>(null);
  const sway = useRef(0);
  useFrame((state, dt) => {
    const c = ctl.current;
    if (!pivot.current || !turn.current || !c) return;
    const focused = c.focus === i, anyFocus = c.focus > -1;
    const z = anyFocus ? (focused ? 0.55 : -2.2) : 0;
    const y = anyFocus && !focused ? 0.35 : 0;
    const x = i * GAP + (anyFocus && !focused ? Math.sign(i - c.focus) * 2.8 : 0);
    pivot.current.position.z = THREE.MathUtils.damp(pivot.current.position.z, z, 3.2, dt);
    pivot.current.position.x = THREE.MathUtils.damp(pivot.current.position.x, x, 3.2, dt);
    pivot.current.position.y = THREE.MathUtils.damp(pivot.current.position.y, RAIL_Y + y, 3.2, dt);
    const hov = c.hovered === i && !anyFocus;
    const ry = focused ? Math.sin(state.clock.elapsedTime * 0.4) * 0.35 + c.spin : hov !== c.turned ? Math.PI : 0;
    turn.current.rotation.y = THREE.MathUtils.damp(turn.current.rotation.y, ry, focused ? 3 : 4.2, dt);
    const target = THREE.MathUtils.clamp(c.velocity * 1.6 * (0.75 + 0.4 * Math.sin(i * 1.7)), -0.22, 0.22);
    sway.current = THREE.MathUtils.damp(sway.current, target, 2.2, dt);
    pivot.current.rotation.z = sway.current + Math.sin(state.clock.elapsedTime * 1.3 + i) * 0.004;
    pivot.current.rotation.x = -sway.current * 0.25;
  });
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (ctl.current) ctl.current.hovered = i;
    document.body.style.cursor = "pointer";
  };
  const out = () => {
    if (ctl.current && ctl.current.hovered === i) ctl.current.hovered = -1;
    document.body.style.cursor = "";
  };
  return (
    <group ref={pivot} position={[i * GAP, RAIL_Y, 0]}>
      <group ref={turn} onPointerOver={over} onPointerOut={out} onClick={(e) => { e.stopPropagation(); if (!ctl.current?.moved) onPick(i); }}>
        <SuitModel spec={p.spec} color={color} position={[0, -HOOK_TOP + 0.03, 0]} />
      </group>
    </group>
  );
}

function Rack({ ctl, onPick, colors }: { ctl: React.RefObject<RailControl>; onPick: (i: number) => void; colors: Record<number, string> }) {
  const lastX = useRef(0);
  const railRef = useRef<THREE.Mesh>(null);
  const rack = useRef<THREE.Group>(null);
  const { camera, scene, size } = useThree();
  const bg = useRef(BASE_BG.clone());
  const tmp = useMemo(() => new THREE.Color(), []);
  const chrome = useMemo(() => chromeMaterial(), []);
  const len = (PRODUCTS.length - 1) * GAP;
  useFrame((_, dt) => {
    const c = ctl.current;
    if (!rack.current || !c) return;
    const aspect = size.width / size.height;
    const narrow = aspect < 0.9;
    const fit = Math.max(1, Math.pow(1.25 / aspect, 0.8));
    const target = c.focus > -1 ? -(c.focus * GAP) - (narrow ? 0 : 0.42) : -c.progress * len;
    rack.current.position.y = THREE.MathUtils.damp(rack.current.position.y, c.focus > -1 && narrow ? 0.42 : 0, 3, dt);
    rack.current.position.x = THREE.MathUtils.damp(rack.current.position.x, target, c.focus > -1 ? 3 : 6, dt);
    const vel = (rack.current.position.x - lastX.current) / Math.max(dt, 1e-3);
    lastX.current = rack.current.position.x;
    c.velocity = THREE.MathUtils.damp(c.velocity, c.focus > -1 ? 0 : vel * 0.12, 6, dt);
    const cz = (c.focus > -1 ? 3.0 : 3.7) * fit;
    if (railRef.current) railRef.current.position.y = THREE.MathUtils.damp(railRef.current.position.y, c.focus > -1 ? RAIL_Y + 1.6 : RAIL_Y + 0.004, 3, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, cz, 2.5, dt);
    camera.lookAt(0, 0.62, 0);
    tmp.set(c.focus > -1 ? PRODUCTS[c.focus].bg : "#0b0c10");
    bg.current.lerp(tmp, 1 - Math.exp(-dt * 3));
    scene.background = bg.current;
    if (scene.fog) {
      const f = scene.fog as THREE.Fog;
      f.color.copy(bg.current);
      f.near = camera.position.z + 0.2;
      f.far = camera.position.z + 4.5;
    }
  });
  return (
    <group ref={rack}>
      <mesh ref={railRef} material={chrome} position={[len / 2, RAIL_Y + 0.004, -0.01]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.013, 0.013, len + 6, 24]} />
      </mesh>
      {PRODUCTS.map((_, i) => (
        <Garment key={i} i={i} ctl={ctl} onPick={onPick} color={colors[i]} />
      ))}
    </group>
  );
}

export default function RailScene({ ctl, onPick, colors }: { ctl: React.RefObject<RailControl>; onPick: (i: number) => void; colors: Record<number, string> }) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      camera={{ position: [0, 0.62, 3.7], fov: 30 }}
      onPointerMissed={() => ctl.current && (ctl.current.hovered = -1)}
    >
      <fog attach="fog" args={["#0b0c10", 3.8, 8]} />
      <Studio intensity={1.05} />
      <Rack ctl={ctl} onPick={onPick} colors={colors} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.35} />
      </mesh>
    </Canvas>
  );
}
