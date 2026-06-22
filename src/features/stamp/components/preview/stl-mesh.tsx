// src/features/stamp/components/preview/stl-mesh.tsx
"use client";

import { useMemo } from "react";
import type { BufferGeometry } from "three";
import { STLLoader } from "three-stdlib";

interface StlMeshProps {
  stlBuffer: ArrayBuffer;
  color?: string;
}

export function StlMesh({ stlBuffer, color = "#ff5500" }: StlMeshProps) {
  const geometry = useMemo<BufferGeometry | null>(() => {
    if (!stlBuffer || stlBuffer.byteLength === 0) return null;

    try {
      const loader = new STLLoader();
      const geom = loader.parse(stlBuffer);
      geom.computeVertexNormals();
      return geom;
    } catch (e) {
      console.error("Failed to parse STL buffer:", e);
      return null;
    }
  }, [stlBuffer]);

  if (!geometry) return null;

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.1} />
    </mesh>
  );
}
