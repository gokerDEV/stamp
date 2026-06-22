// src/geometry/svg/parse-svg.ts
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

export function parseSvg(svgString: string): SVGElement | null {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, "image/svg+xml");
  const svgElement = doc.querySelector("svg");

  if (!svgElement) {
    return null;
  }

  return svgElement;
}

export function extractPolygonsFromSvg(
  svgString: string,
): readonly (readonly (readonly [number, number])[])[][] {
  const loader = new SVGLoader();
  const svgData = loader.parse(svgString);
  const polygons: (readonly (readonly [number, number])[])[][] = [];

  for (const path of svgData.paths) {
    const shapes = path.toShapes(true);
    for (const shape of shapes) {
      // Get outer contour
      const points = shape.getPoints();
      const outerContour = points.map((p) => [p.x, p.y] as const);

      const shapeContours: (readonly (readonly [number, number])[])[] = [
        outerContour,
      ];

      // Get holes
      if (shape.holes && shape.holes.length > 0) {
        for (const hole of shape.holes) {
          const holePoints = hole.getPoints();
          shapeContours.push(holePoints.map((p) => [p.x, p.y] as const));
        }
      }

      polygons.push(shapeContours);
    }
  }

  return polygons;
}
