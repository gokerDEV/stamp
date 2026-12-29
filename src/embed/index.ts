/**
 * Embeddable surface for hosting Stamp inside next.goker.art (or any React 19 shell).
 */

export { StampEditor } from "../features/stamp/components/stamp-editor";
export * from "../core";

export type StampExportFormat = "stl";

export interface StampStudioHostContract {
  /** Optional initial millimeter configuration. */
  initialSizeMm?: number;
  /** Host quota/auth gate invoked before STL download. Return false to block. */
  onBeforeExport?: (format: StampExportFormat) => Promise<boolean> | boolean;
  /** Telemetry/toast hook after STL export completes. */
  onExportComplete?: (format: StampExportFormat) => void;
}

export const STAMP_STUDIO_META = {
  id: "stamp",
  title: "3D Stamp Generator",
  route: "/stamp",
  mcpServer: "@goker/stamp-mcp",
  storage: "indexeddb",
  quotaActions: ["stl"] as const,
} as const;
