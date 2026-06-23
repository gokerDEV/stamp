// src/features/stamp/models/stamp-configuration.ts
export type StampConfiguration = {
  readonly type: "stamp" | "mold";
  readonly width: number;
  readonly height: number;
  readonly baseThickness: number;
  readonly reliefHeight: number;
  readonly safeMargin: number;
  readonly connectorTolerance: number;
};
