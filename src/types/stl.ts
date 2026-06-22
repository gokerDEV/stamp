// src/types/stl.ts
export type StlExportResult = {
  readonly success: boolean;
  readonly buffer?: ArrayBuffer;
  readonly error?: string;
};
