// src/features/stamp/components/preview/stamp-preview-canvas.tsx
"use client";

import { Center, Environment, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useState } from "react";
import { PreviewStateOverlay } from "./preview-state-overlay";
import { StlMesh } from "./stl-mesh";

interface StampPreviewCanvasProps {
  stlBuffer: ArrayBuffer | null;
  state: "idle" | "parsing" | "generating" | "success" | "error";
}

export function StampPreviewCanvas({
  stlBuffer,
  state,
}: StampPreviewCanvasProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className="relative w-full h-[400px] md:h-full min-h-[400px] bg-slate-50 dark:bg-slate-950 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={() => setIsHovered(true)}
      onTouchEnd={() => setIsHovered(false)}
    >
      <PreviewStateOverlay state={state} />

      <Canvas shadows camera={{ position: [0, 25, 100], fov: 45 }}>
        <color attach="background" args={["#f8fafc"]} />

        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={1}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <Environment preset="city" />

        <OrbitControls
          makeDefault
          autoRotate={state === "success" && !isHovered}
          autoRotateSpeed={0.5}
        />

        {stlBuffer && state === "success" && (
          <Center>
            <StlMesh stlBuffer={stlBuffer} color="#fb923c" />
          </Center>
        )}
      </Canvas>
    </div>
  );
}
