// src/features/stamp/constants/stamp-constants.ts
export const STAMP_DIMENSIONS = {
  type: "stamp",
  width: 50,
  height: 50,
  baseThickness: 2,
  reliefHeight: 2,
  safeMargin: 0,
  connectorTolerance: 0.25,
} as const;

export const BOOLEAN_OVERLAP = 0.08;
