// src/workers/geometry-worker.types.ts
import type { StampConfiguration } from "../features/stamp/models/stamp-configuration";
import type { GeometryValidationIssue } from "../features/stamp/models/stamp-validation";

export type GeometryWorkerRequest =
  | {
      readonly type: "generate-stamp";
      readonly svg: string;
      readonly polygons: readonly (readonly (readonly [number, number])[])[][]; // Array of shapes, each shape is an array of contours (first is outer, rest are holes)
      readonly svgBounds: { width: number; height: number; minX: number; minY: number };
      readonly configuration: StampConfiguration;
    }
  | {
      readonly type: "validate-svg";
      readonly svg: string;
    };

export type GeometryWorkerResponse =
  | {
      readonly type: "generation-complete";
      readonly stl: ArrayBuffer;
    }
  | {
      readonly type: "validation-complete";
      readonly issues: readonly GeometryValidationIssue[];
    }
  | {
      readonly type: "generation-error";
      readonly message: string;
    };
