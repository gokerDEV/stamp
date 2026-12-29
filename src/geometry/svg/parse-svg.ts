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
  
  // Collect all subpaths into a single massive shape.
  // This bypasses Three.js's flaky CW/CCW hole classification
  // and allows Manifold 3D's robust clipper logic to handle it natively using fill rules.
  const allContours: (readonly (readonly [number, number])[])[] = [];

  for (const path of svgData.paths) {
    if (path.subPaths && path.subPaths.length > 0) {
      for (const subPath of path.subPaths) {
        const points = subPath.getPoints();
        if (points.length > 2) {
          allContours.push(points.map((p) => [p.x, p.y] as const));
        }
      }
    } else {
      // Fallback for paths without explicit subPaths but still renderable
      const shapes = SVGLoader.createShapes(path);
      for (const shape of shapes) {
        const points = shape.getPoints();
        if (points.length > 2) {
          allContours.push(points.map((p) => [p.x, p.y] as const));
        }
        if (shape.holes) {
          for (const hole of shape.holes) {
            const holePoints = hole.getPoints();
            if (holePoints.length > 2) {
              allContours.push(holePoints.map((p) => [p.x, p.y] as const));
            }
          }
        }
      }
    }
  }

  if (allContours.length > 0) {
    polygons.push(allContours);
  }

  return polygons;
}
