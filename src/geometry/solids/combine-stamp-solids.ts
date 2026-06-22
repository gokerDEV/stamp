// src/geometry/solids/combine-stamp-solids.ts
import type { ManifoldModule, ManifoldT } from "../adapters/manifold-adapter";

export function combineStampSolids(
  m: ManifoldModule,
  base: ManifoldT,
  relief: ManifoldT | null,
  connectorCut: ManifoldT | null,
): ManifoldT {
  // Union base and relief if relief exists
  let result = base;
  if (relief && !relief.isEmpty()) {
    result = m.Manifold.union(base, relief);
  }

  // Subtract connector cut if it exists and is not empty
  if (connectorCut && !connectorCut.isEmpty()) {
    result = m.Manifold.difference(result, connectorCut);
  }

  return result;
}
