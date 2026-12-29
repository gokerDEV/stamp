// src/geometry/svg/calculate-svg-bounds.ts
import type { SvgBounds } from "../../types/svg";

export function calculateSvgBounds(svgElement: SVGElement): SvgBounds {
  // If the element is attached to the DOM, getBBox works.
  // Otherwise, we might need a fallback. For MVP, we assume
  // the width/height or viewBox attributes are present if not attached,
  // or we temporarily attach it to calculate bounds.

  // Try viewBox first
  const viewBox = svgElement.getAttribute("viewBox");
  if (viewBox) {
    const parts = viewBox.split(/\s+/).map(Number);
    if (parts.length === 4 && !parts.some(isNaN)) {
      return {
        minX: parts[0],
        minY: parts[1],
        width: parts[2],
        height: parts[3],
        maxX: parts[0] + parts[2],
        maxY: parts[1] + parts[3],
      };
    }
  }

  // Try width/height attributes
  const widthAttr = svgElement.getAttribute("width");
  const heightAttr = svgElement.getAttribute("height");

  if (widthAttr && heightAttr) {
    const width = parseFloat(widthAttr);
    const height = parseFloat(heightAttr);
    if (!isNaN(width) && !isNaN(height)) {
      return {
        minX: 0,
        minY: 0,
        width,
        height,
        maxX: width,
        maxY: height,
      };
    }
  }

  // Fallback if no viewBox or width/height
  return {
    minX: 0,
    minY: 0,
    width: 100,
    height: 100,
    maxX: 100,
    maxY: 100,
  };
}
