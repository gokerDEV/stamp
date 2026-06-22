// src/features/stamp/components/preview/preview-state-overlay.tsx
import { Cuboid, Loader2 } from "lucide-react";

interface PreviewStateOverlayProps {
  state: "idle" | "parsing" | "generating" | "success" | "error";
}

export function PreviewStateOverlay({ state }: PreviewStateOverlayProps) {
  if (state === "success") return null;

  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-100/80 dark:bg-slate-900/80 backdrop-blur-sm pointer-events-none rounded-lg border border-slate-200 dark:border-slate-800">
      {state === "idle" && (
        <div className="flex flex-col items-center text-slate-500">
          <Cuboid className="w-12 h-12 mb-4 opacity-50" />
          <p className="text-sm font-medium">
            Upload an SVG to generate preview
          </p>
        </div>
      )}

      {(state === "parsing" || state === "generating") && (
        <div className="flex flex-col items-center text-slate-600 dark:text-slate-400">
          <Loader2 className="w-10 h-10 mb-4 animate-spin text-orange-500" />
          <p className="text-sm font-medium animate-pulse">
            {state === "parsing" ? "Parsing SVG..." : "Generating 3D Solid..."}
          </p>
        </div>
      )}

      {state === "error" && (
        <div className="flex flex-col items-center text-red-500">
          <Cuboid className="w-12 h-12 mb-4 opacity-50" />
          <p className="text-sm font-medium">Generation Failed</p>
        </div>
      )}
    </div>
  );
}
