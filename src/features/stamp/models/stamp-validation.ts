// src/features/stamp/models/stamp-validation.ts
export type GeometryValidationCode =
  | "unsupported_elements"
  | "empty_svg"
  | "open_paths"
  | "invalid_dimensions"
  | "small_details"
  | "generation_failed"
  | "non_manifold";

export type GeometryValidationIssue = {
  readonly code: GeometryValidationCode;
  readonly message: string;
  readonly severity: "warning" | "error";
};
