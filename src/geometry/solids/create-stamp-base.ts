// src/geometry/solids/create-stamp-base.ts
import type { StampConfiguration } from "@/features/stamp/models/stamp-configuration";
import type { ManifoldModule, ManifoldT } from "../adapters/manifold-adapter";

export function createStampBase(
  m: ManifoldModule,
  config: StampConfiguration,
): ManifoldT {
  // A simple rectangular base
  // We center it at origin, with Z starting from 0 to baseThickness

  const width = config.width;
  const height = config.height;

  return m.Manifold.cube(
    [width, height, config.baseThickness],
    true, // center
  ).translate([0, 0, config.baseThickness / 2]); // Translate so Z ranges from 0 to baseThickness
}
