"use client";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { buildSuit, type SuitSpec } from "./suit";

/** Renders a procedural suit and tweens its fabric colour when `color` changes. */
export function SuitModel({ spec, color, ...props }: { spec: SuitSpec; color?: string } & Omit<React.ComponentProps<"group">, "children">) {
  const built = useMemo(() => buildSuit(spec), [spec]);
  useEffect(() => () => built.dispose(), [built]);
  useEffect(() => {
    if (!color) return;
    const c = new THREE.Color(color);
    built.fabric.forEach((m) => {
      gsap.to(m.color, { r: c.r, g: c.g, b: c.b, duration: 1.1, ease: "power3.inOut" });
      const s = c.clone().lerp(new THREE.Color("#ffffff"), 0.25);
      gsap.to(m.sheenColor, { r: s.r, g: s.g, b: s.b, duration: 1.1, ease: "power3.inOut" });
    });
  }, [color, built]);
  return (
    <group {...props}>
      <primitive object={built.group} />
    </group>
  );
}
