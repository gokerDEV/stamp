// src/features/stamp/components/preview/preview-state-overlay.tsx
import { Cuboid, Loader2 } from "lucide-react";

interface PreviewStateOverlayProps {
  state: "idle" | "parsing" | "generating" | "success" | "error";
}

export function PreviewStateOverlay({ state }: PreviewStateOverlayProps) {
  if (state === "success") return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center rounded-b-xl bg-muted/75 backdrop-blur-sm">
      {state === "idle" && (
        <div className="flex flex-col items-center text-muted-foreground">
          <Cuboid className="mb-4 h-12 w-12 opacity-50" />
          <p className="text-sm font-medium">
            Upload an SVG or image to generate preview
          </p>
        </div>
      )}

      {(state === "parsing" || state === "generating") && (
        <div className="flex flex-col items-center text-muted-foreground">
          <Loader2 className="mb-4 h-10 w-10 animate-spin text-primary" />
          <p className="animate-pulse text-sm font-medium">
            {state === "parsing" ? "Parsing SVG..." : "Generating 3D Solid..."}
          </p>
        </div>
      )}

      {state === "error" && (
        <div className="flex flex-col items-center text-destructive">
          <Cuboid className="mb-4 h-12 w-12 opacity-50" />
          <p className="text-sm font-medium">Generation Failed</p>
        </div>
      )}
    </div>
  );
}
