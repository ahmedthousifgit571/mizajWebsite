import * as THREE from "three";

/**
 * Procedural woven-cloth normal map (twill / plain / velvet), generated on a canvas.
 * No image assets needed, so it is free and licence-clean.
 */
const cache = new Map<string, THREE.Texture>();

export type Weave = "twill" | "plain" | "velvet" | "jacquard";

export function weaveNormal(kind: Weave = "twill"): THREE.Texture {
  const hit = cache.get(kind);
  if (hit) return hit;
  const S = 256;
  const h = new Float32Array(S * S);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      let v = 0;
      if (kind === "twill") {
        // diagonal 2/2 twill ribs + fine thread detail
        v = 0.5 + 0.5 * Math.sin(((x + y) / S) * Math.PI * 2 * 32);
        v = v * 0.8 + 0.2 * (0.5 + 0.5 * Math.sin((x / S) * Math.PI * 2 * 128));
      } else if (kind === "plain") {
        v = 0.5 + 0.25 * Math.sin((x / S) * Math.PI * 2 * 48) + 0.25 * Math.sin((y / S) * Math.PI * 2 * 48);
      } else if (kind === "jacquard") {
        const u = (x / S) * Math.PI * 2 * 6, w = (y / S) * Math.PI * 2 * 6;
        v = 0.5 + 0.5 * Math.sin(u) * Math.sin(w) * Math.cos(u * 0.5 + w);
        v = v * 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(((x - y) / S) * Math.PI * 2 * 64));
      } else {
        v = 0.5;
      }
      h[y * S + x] = v + (rnd() - 0.5) * (kind === "velvet" ? 0.5 : 0.12);
    }
  }
  const data = new Uint8Array(S * S * 4);
  const k = kind === "velvet" ? 1.2 : 2.2;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const l = h[y * S + ((x - 1 + S) % S)], r = h[y * S + ((x + 1) % S)];
      const d = h[((y - 1 + S) % S) * S + x], u = h[((y + 1) % S) * S + x];
      const nx = (l - r) * k, ny = (d - u) * k, nz = 1;
      const len = Math.hypot(nx, ny, nz);
      const i = (y * S + x) * 4;
      data[i] = ((nx / len) * 0.5 + 0.5) * 255;
      data[i + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      data[i + 2] = ((nz / len) * 0.5 + 0.5) * 255;
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(kind, tex);
  return tex;
}

export function fabricMaterial(color: string, weave: Weave = "twill", repeat = 14): THREE.MeshPhysicalMaterial {
  const n = weaveNormal(weave).clone();
  n.needsUpdate = true;
  n.repeat.set(repeat, repeat);
  const c = new THREE.Color(color);
  const velvet = weave === "velvet";
  return new THREE.MeshPhysicalMaterial({
    color: c,
    roughness: velvet ? 0.95 : 0.78,
    metalness: 0,
    sheen: velvet ? 1 : 0.6,
    sheenRoughness: velvet ? 0.35 : 0.6,
    sheenColor: c.clone().lerp(new THREE.Color("#ffffff"), velvet ? 0.45 : 0.25),
    normalMap: n,
    normalScale: new THREE.Vector2(velvet ? 0.15 : 0.35, velvet ? 0.15 : 0.35),
    envMapIntensity: 0.42,
  });
}

export function satinMaterial(color: string): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    roughness: 0.32,
    metalness: 0.05,
    clearcoat: 0.4,
    clearcoatRoughness: 0.35,
    sheen: 0.3,
    sheenColor: new THREE.Color("#ffffff"),
  });
}

export function goldMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({ color: "#d1a95a", metalness: 1, roughness: 0.28 });
}

export function chromeMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({ color: "#e8e9ec", metalness: 1, roughness: 0.18 });
}
