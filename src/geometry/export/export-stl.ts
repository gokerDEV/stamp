// src/geometry/export/export-stl.ts
import type { ManifoldModule, ManifoldT } from "../adapters/manifold-adapter";

export function exportStl(m: ManifoldModule, solid: ManifoldT): ArrayBuffer {
  // Extract a mesh from the manifold solid
  const mesh = solid.getMesh();

  // Calculate total triangles
  const numTriangles = mesh.triVerts.length / 3;

  // Binary STL format:
  // 80 bytes header
  // 4 bytes uint32 (number of triangles)
  // per triangle: 50 bytes
  //  - 3*4 bytes float32 normal
  //  - 3*4 bytes float32 vertex1
  //  - 3*4 bytes float32 vertex2
  //  - 3*4 bytes float32 vertex3
  //  - 2 bytes uint16 attribute byte count

  const buffer = new ArrayBuffer(84 + numTriangles * 50);
  const view = new DataView(buffer);

  // Header is empty (all zeros)

  // Number of triangles
  view.setUint32(80, numTriangles, true);

  let offset = 84;

  for (let i = 0; i < numTriangles; i++) {
    // Normal (just 0,0,0, many slicers compute it anyway, or we could calculate it)
    view.setFloat32(offset, 0, true);
    view.setFloat32(offset + 4, 0, true);
    view.setFloat32(offset + 8, 0, true);
    offset += 12;

    // Vertices
    for (let j = 0; j < 3; j++) {
      const vertIndex = mesh.triVerts[i * 3 + j];
      const x = mesh.vertProperties[vertIndex * mesh.numProp + 0];
      const y = mesh.vertProperties[vertIndex * mesh.numProp + 1];
      const z = mesh.vertProperties[vertIndex * mesh.numProp + 2];

      view.setFloat32(offset, x, true);
      view.setFloat32(offset + 4, y, true);
      view.setFloat32(offset + 8, z, true);
      offset += 12;
    }

    // Attribute byte count
    view.setUint16(offset, 0, true);
    offset += 2;
  }

  return buffer;
}
