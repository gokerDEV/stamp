// src/geometry/solids/create-handle-connector.ts
import type { StampConfiguration } from "../../features/stamp/models/stamp-configuration";
import type { ManifoldModule, ManifoldT } from "../adapters/manifold-adapter";

export function createHandleConnector(
  m: ManifoldModule,
  config: StampConfiguration,
): ManifoldT | null {
  // The user requested a solid back with no gap.
  // We return null so it doesn't subtract anything from the base.
  return null;
}
