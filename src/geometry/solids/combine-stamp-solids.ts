import type { StampConfiguration } from "../../features/stamp/models/stamp-configuration";
import type { ManifoldModule, ManifoldT } from "../adapters/manifold-adapter";

export function combineStampSolids(
  m: ManifoldModule,
  base: ManifoldT,
  relief: ManifoldT | null,
  connectorCut: ManifoldT | null,
  config: StampConfiguration,
): ManifoldT {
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
