// src/features/stamp/models/stamp-generation-state.ts
import type { GeometryValidationIssue } from "./stamp-validation";

export type StampGenerationResult =
  | {
      readonly success: true;
      readonly stl: ArrayBuffer;
    }
  | {
      readonly success: false;
      readonly issues: readonly GeometryValidationIssue[];
    };
