// src/geometry/solids/create-stamp-base.ts
import type { StampConfiguration } from "../../features/stamp/models/stamp-configuration";
import type { ManifoldModule, ManifoldT } from "../adapters/manifold-adapter";

export function createStampBase(
  m: ManifoldModule,
  config: StampConfiguration,
): ManifoldT {
  // A simple rectangular base
  // We center it at origin, with Z starting from 0 to baseThickness

  const width = config.width;
  const height = config.height;

  if (config.type === "mold") {
    // Mold mode: 
    const outerWidth = width + 4;
    const outerHeight = height + 4;
    const totalHeight = 6; // User specified 6mm total height
    const stampBaseThickness = 2; // The top 2mm will be completely empty for the stamp's base

    const outerBox = m.Manifold.cube(
      [outerWidth, outerHeight, totalHeight],
      true,
    ).translate([0, 0, totalHeight / 2]);

    // Inner cavity: width x height, starting from Z=2 to Z=6 (4mm depth)
    const innerCavity = m.Manifold.cube(
      [width, height, 4],
      true,
    ).translate([0, 0, 2 + (4 / 2)]);

    // Subtract inner cavity from outer box to create an empty mold cup
    return m.Manifold.difference(outerBox, innerCavity);
  }

  // Stamp mode
  return m.Manifold.cube(
    [width, height, config.baseThickness],
    true, // center
  ).translate([0, 0, config.baseThickness / 2]); // Translate so Z ranges from 0 to baseThickness
}
