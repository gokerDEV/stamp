// src/geometry/validation/validate-manifold.ts

import type { GeometryValidationIssue } from "../../features/stamp/models/stamp-validation";
import type { ManifoldModule, ManifoldT } from "../adapters/manifold-adapter";

export function validateManifold(
  m: ManifoldModule,
  solid: ManifoldT,
): GeometryValidationIssue[] {
  const issues: GeometryValidationIssue[] = [];

  if (solid.isEmpty()) {
    issues.push({
      code: "generation_failed",
      message: "Generated geometry is empty.",
      severity: "error",
    });
    return issues;
  }

  // A Manifold solid should inherently be manifold by definition of the library.
  // However, we can check its status or property invariants.
  const status = solid.status() as unknown as string;
  if (status !== "NoError" && status !== "NO_ERROR" && status !== (0 as any)) {
    issues.push({
      code: "non_manifold",
      message: `Mesh validation failed with error code: ${status}`,
      severity: "error",
    });
  }

  return issues;
}
