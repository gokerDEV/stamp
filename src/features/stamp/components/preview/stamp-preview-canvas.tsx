// src/features/stamp/components/preview/stamp-preview-canvas.tsx
"use client";

import { Center, Environment, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { PreviewStateOverlay } from "./preview-state-overlay";
import { StlMesh } from "./stl-mesh";

interface StampPreviewCanvasProps {
  stlBuffer: ArrayBuffer | null;
  state: "idle" | "parsing" | "generating" | "success" | "error";
}

function useIsDarkTheme(): boolean {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setIsDark(root.classList.contains("dark"));
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

export function StampPreviewCanvas({
  stlBuffer,
  state,
}: StampPreviewCanvasProps) {
  const [isHovered, setIsHovered] = useState(false);
  const isDark = useIsDarkTheme();
  const canvasBg = isDark ? "#141417" : "#f4f4f5";

  return (
    <div
      className="relative h-[420px] min-h-[420px] w-full overflow-hidden rounded-b-xl bg-muted/40 md:h-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={() => setIsHovered(true)}
      onTouchEnd={() => setIsHovered(false)}
    >
      <PreviewStateOverlay state={state} />

      <Canvas shadows camera={{ position: [0, 25, 100], fov: 45 }}>
        <color attach="background" args={[canvasBg]} />

        <ambientLight intensity={isDark ? 0.65 : 0.55} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={isDark ? 1.15 : 1}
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
