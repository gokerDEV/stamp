// src/geometry/solids/create-svg-relief.ts
import type { StampConfiguration } from "@/features/stamp/models/stamp-configuration";
import type { ManifoldModule, ManifoldT } from "../adapters/manifold-adapter";

export function createSvgRelief(
  m: ManifoldModule,
  polygons: readonly (readonly (readonly [number, number])[])[][],
  config: StampConfiguration,
): ManifoldT | null {
  // polygons is an array of shapes.
  // Each shape is an array of contours, where contour[0] is the outer boundary
  // and contour[1..n] are holes.

  let result: ManifoldT | null = null;

  for (const shapeContours of polygons) {
    if (shapeContours.length === 0) continue;

    // Convert arrays of [x,y] to Manifold format
    const crossSectionPolygons = shapeContours.map((contour) =>
      contour.map((pt) => [pt[0], pt[1]] as [number, number]),
    );

    const crossSection = new m.CrossSection(crossSectionPolygons, "EvenOdd");

    const extruded = m.Manifold.extrude(
      crossSection,
      config.reliefHeight,
      0, // nDivisions
      0, // twist
      [1, 1], // scaleTop
    );

    // We add this extruded shape to our result.
    if (result) {
      result = m.Manifold.union(result, extruded);
    } else {
      result = extruded;
    }
  }

  // If no polygons were extruded, return null
  if (!result || result.isEmpty()) {
    return null;
  }

  // Calculate current bounding box of the relief
  const box = result.boundingBox();
  const currentWidth = box.max[0] - box.min[0];
  const currentHeight = box.max[1] - box.min[1];

  // Prevent divide by zero if geometry is invalid
  if (currentWidth <= 0 || currentHeight <= 0) {
    return null;
  }

  // Calculate scale factor to fit within max dimensions
  const targetWidth = config.width - config.safeMargin * 2;
  const targetHeight = config.height - config.safeMargin * 2;

  const scaleX = targetWidth / currentWidth;
  const scaleY = targetHeight / currentHeight;
  const scale = Math.min(scaleX, scaleY); // Keep aspect ratio

  // Apply scale
  result = result.scale([scale, scale, 1]);

  if (config.type === "mold") {
    // Mold mode: Just vertically mirror to fix SVG Y-axis inversion, no horizontal mirror (reads forward)
    result = result.mirror([0, 1, 0]);
  } else {
    // Stamp mode: Rotate 180 degrees to flip the SVG Y-axis inversion and create a horizontally mirrored stamp
    result = result.rotate([0, 0, 180]);
  }

  // Recalculate bounding box after scaling and mirroring to center it properly
  const newBox = result.boundingBox();
  const centerX = (newBox.min[0] + newBox.max[0]) / 2;
  const centerY = (newBox.min[1] + newBox.max[1]) / 2;

  // The base has thickness `baseThickness`. The relief starts slightly inside the base for overlap.
  // We translate the relief up to `baseThickness - overlap` and center it on X/Y.
  const overlap = 0.08; // BOOLEAN_OVERLAP
  const zOffset = config.baseThickness - overlap;

  return result.translate([-centerX, -centerY, zOffset]);
}
