import type { StampConfiguration } from "../features/stamp/models/stamp-configuration";
import { getManifold } from "../geometry/adapters/manifold-adapter";
import { exportStl } from "../geometry/export/export-stl";
import { combineStampSolids } from "../geometry/solids/combine-stamp-solids";
import { createHandleConnector } from "../geometry/solids/create-handle-connector";
import { createStampBase } from "../geometry/solids/create-stamp-base";
import { createSvgRelief } from "../geometry/solids/create-svg-relief";
import { calculateSvgBounds } from "../geometry/svg/calculate-svg-bounds";
import { validateManifold } from "../geometry/validation/validate-manifold";

export type { StampConfiguration };
export {
  calculateSvgBounds,
  combineStampSolids,
  createHandleConnector,
  createStampBase,
  createSvgRelief,
  exportStl,
  getManifold,
  validateManifold,
};

export const DEFAULT_STAMP_CONFIG: StampConfiguration = {
  type: "stamp",
  width: 50,
  height: 50,
  baseThickness: 4,
  reliefHeight: 2.2,
  safeMargin: 3,
  connectorTolerance: 0.2,
};

export interface StampConfigIssue {
  severity: "error" | "warning";
  field: string;
  message: string;
}

/** Validate 3D printing tolerances & optional SVG markup before running Manifold CSG. */
export function validateStampConfiguration(
  config: Partial<StampConfiguration>,
  svg?: string,
): { ok: boolean; normalized: StampConfiguration; issues: StampConfigIssue[] } {
  const normalized: StampConfiguration = { ...DEFAULT_STAMP_CONFIG, ...config };
  const issues: StampConfigIssue[] = [];

  if (normalized.type !== "stamp" && normalized.type !== "mold") {
    issues.push({ severity: "error", field: "type", message: 'Mode must be "stamp" or "mold".' });
  }
  if (normalized.width < 10 || normalized.width > 200) {
    issues.push({ severity: "error", field: "width", message: "Width must be between 10mm and 200mm." });
  }
  if (normalized.height < 10 || normalized.height > 200) {
    issues.push({ severity: "error", field: "height", message: "Height must be between 10mm and 200mm." });
  }
  if (normalized.baseThickness < 1.5 || normalized.baseThickness > 20) {
    issues.push({ severity: "error", field: "baseThickness", message: "Base thickness must be 1.5mm–20mm." });
  }
  if (normalized.reliefHeight < 0.6 || normalized.reliefHeight > 8) {
    issues.push({ severity: "error", field: "reliefHeight", message: "Relief height must be 0.6mm–8mm." });
  }
  if (normalized.safeMargin < 1) {
    issues.push({ severity: "warning", field: "safeMargin", message: "Safe margin under 1mm risks edge clipping." });
  }
  if (svg !== undefined) {
    if (!/<svg[\s>]/i.test(svg)) {
      issues.push({ severity: "error", field: "svg", message: "Input does not contain an <svg> root element." });
    } else if (!/viewBox=/i.test(svg)) {
      issues.push({ severity: "warning", field: "svg", message: "SVG is missing a viewBox attribute; scaling may vary." });
    }
  }

  return {
    ok: !issues.some((i) => i.severity === "error"),
    normalized,
    issues,
  };
}

export type PolygonContours = (readonly (readonly [number, number])[])[];

/** Headless Manifold 3D pipeline: polygons + config -> validated binary STL buffer. */
export async function generateStampStlFromPolygons(
  polygons: readonly PolygonContours[],
  svgBounds: { width: number; height: number; minX: number; minY: number },
  config: Partial<StampConfiguration> = {},
): Promise<{
  ok: boolean;
  stl?: ArrayBuffer;
  byteLength: number;
  validationIssues: ReturnType<typeof validateManifold>;
}> {
  const { normalized } = validateStampConfiguration(config);
  const m = await getManifold();
  m.setup();

  const base = createStampBase(m, normalized);
  const relief = createSvgRelief(m, polygons, normalized, svgBounds);
  const connector = normalized.type === "stamp" ? createHandleConnector(m, normalized) : null;
  const finalSolid = combineStampSolids(m, base, relief, connector, normalized);
  const validationIssues = validateManifold(m, finalSolid);
  const hasErrors = validationIssues.some((i) => i.severity === "error");

  if (hasErrors) {
    return { ok: false, byteLength: 0, validationIssues };
  }

  const stl = exportStl(m, finalSolid);
  return { ok: true, stl, byteLength: stl.byteLength, validationIssues };
}

export const STAMP_MCP_SPEC = `# Stamp 3D Geometry Specification

Headless Manifold 3D stamp & mold generator for 3D printing (FDM / SLA).

Configuration fields (all dimensions in millimeters):
- type: "stamp" | "mold"
- width: 10..200 (default 50mm)
- height: 10..200 (default 50mm)
- baseThickness: 1.5..20 (default 4mm)
- reliefHeight: 0.6..8 (default 2.2mm; recommended 2.0–2.5mm for ink stamps)
- safeMargin: >= 1 (default 3mm)
- connectorTolerance: 0.1..0.5 (default 0.2mm)

Best practices for printable artwork:
- Use closed vector contours (outer CCW, holes CW) with minimum line width >= 0.8mm.
- Horizontal mirroring is applied automatically when embossing ink stamps so stamped impressions read forward.
`;
