"use client";
import { Environment, Lightformer } from "@react-three/drei";

/** Soft studio lighting built from light cards: no HDR download needed. */
export function Studio({ warm = false, intensity = 1 }: { warm?: boolean; intensity?: number }) {
  return (
    <>
      <ambientLight intensity={0.25 * intensity} />
      <directionalLight
        position={[1.6, 3.2, 2.6]}
        intensity={2.4 * intensity}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
      />
      <spotLight position={[-2.5, 1.6, -2]} angle={0.6} penumbra={1} intensity={30 * intensity} color={warm ? "#ffd9a8" : "#9fb2ff"} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3.2 * intensity} position={[0, 4, 2.5]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.6 * intensity} position={[0, 0.6, 5]} scale={[10, 2.5, 1]} />
        <Lightformer form="rect" intensity={1.4 * intensity} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 4, 1]} color={warm ? "#ffe2bd" : "#ffffff"} />
        <Lightformer form="rect" intensity={2 * intensity} position={[5, 1, -1]} rotation-y={-Math.PI / 2} scale={[3, 5, 1]} color="#a9b8ff" />
        <Lightformer form="ring" intensity={1.2 * intensity} position={[0, 2, -5]} scale={3} />
      </Environment>
    </>
  );
}
