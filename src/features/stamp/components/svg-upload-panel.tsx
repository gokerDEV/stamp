"use client";

import { AlertCircle, CheckCircle2, Settings2 } from "lucide-react";
import React from "react";
import { FileDropzone } from "../../../components/common/file-dropzone";
import { Alert, AlertDescription, AlertTitle } from "../../../components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Slider } from "../../../components/ui/slider";
import { Switch } from "../../../components/ui/switch";
import { Label } from "../../../components/ui/label";
import type { GeometryValidationIssue } from "../models/stamp-validation";
import type { useImageTracer } from "../hooks/use-image-tracer";

import type { useUploadHistory } from "../hooks/use-upload-history";

interface SvgUploadPanelProps {
  onFileSelect: (file: File) => void;
  svgFileName: string | null;
  validationIssues: readonly GeometryValidationIssue[];
  generationState: "idle" | "parsing" | "generating" | "success" | "error";
  tracer: ReturnType<typeof useImageTracer>;
  historyManager: ReturnType<typeof useUploadHistory>;
  assetBasePath?: string;
}

export function SvgUploadPanel({
  onFileSelect,
  svgFileName,
  validationIssues,
  generationState,
  tracer,
  historyManager,
  assetBasePath = "",
}: SvgUploadPanelProps) {
  const base = assetBasePath.replace(/\/+$/, "");
  const EXAMPLES = [
    { id: "example-1", name: "example.png", url: `${base}/example.png` },
  ];
  const hasErrors = validationIssues.some((i) => i.severity === "error");

  const handleLoadExample = async (example: typeof EXAMPLES[0]) => {
    try {
      const res = await fetch(example.url);
      if (res.ok) {
        const blob = await res.blob();
        const file = new File([blob], example.name, { type: "image/png" });
        onFileSelect(file);
      }
    } catch (e) {
      console.error("Failed to load example", e);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>1. Upload Design</CardTitle>
        <CardDescription>
          Upload an image (PNG/JPG) or SVG. Images will be automatically traced
          into 3D-ready vector shapes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!svgFileName || hasErrors ? (
          <div className="space-y-4">
            <FileDropzone onFileSelect={onFileSelect} />
            
            {EXAMPLES.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Examples
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 snap-x">
                  {EXAMPLES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLoadExample(item)}
                      className="relative h-16 w-16 shrink-0 snap-start overflow-hidden rounded-lg border border-border bg-white transition-colors hover:border-primary"
                      title={item.name}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.url}
                        alt={item.name}
                        className="h-full w-full object-contain p-1"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {historyManager.history.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Recent Uploads
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 snap-x">
                  {historyManager.history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        historyManager.loadHistoryItem(item).then(onFileSelect);
                      }}
                      className="relative h-16 w-16 shrink-0 snap-start overflow-hidden rounded-lg border border-border bg-white transition-colors hover:border-primary"
                      title={item.name}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.dataUrl}
                        alt={item.name}
                        className="h-full w-full object-contain p-1"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 p-3.5">
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
              <span className="max-w-[220px] truncate text-sm font-medium text-foreground">
                {svgFileName}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onFileSelect(new File([], ""))}
              className="text-xs font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
            >
              Change file
            </button>
          </div>
        )}

        {tracer.file && (
          <div className="mt-4 space-y-4 rounded-xl border border-border bg-muted/30 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Settings2 className="h-4 w-4 text-primary" />
              Image Trace Settings
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-muted-foreground">
                    Threshold
                  </Label>
                  <span className="font-mono text-xs text-muted-foreground">
                    {tracer.threshold === -1 ? "Auto" : tracer.threshold}
                  </span>
                </div>
                <Slider
                  value={[tracer.threshold]}
                  min={-1}
                  max={255}
                  step={1}
                  onValueChange={([val]) => tracer.setThreshold(val)}
                  disabled={tracer.isProcessing}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label
                  htmlFor="invert-trace"
                  className="text-xs text-muted-foreground"
                >
                  Invert Colors
                </Label>
                <Switch
                  id="invert-trace"
                  checked={tracer.invert}
                  onCheckedChange={tracer.setInvert}
                  disabled={tracer.isProcessing}
                />
              </div>
            </div>

            {tracer.isProcessing && (
              <div className="animate-pulse text-xs text-muted-foreground">
                Tracing image...
              </div>
            )}

            {!tracer.isProcessing && tracer.svgString && (
              <div className="mt-4 flex max-h-[170px] items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-3 text-black">
                <div
                  className="h-full w-full [&>svg]:max-h-[140px] [&>svg]:w-full [&>svg]:object-contain"
                  dangerouslySetInnerHTML={{ __html: tracer.svgString }}
                />
              </div>
            )}
          </div>
        )}

        {validationIssues.length > 0 && (
          <div className="space-y-2 mt-4">
            {validationIssues.map((issue, idx) => (
              <Alert
                key={idx}
                variant={issue.severity === "error" ? "destructive" : "default"}
              >
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>
                  {issue.severity === "error" ? "Error" : "Warning"}
                </AlertTitle>
                <AlertDescription>{issue.message}</AlertDescription>
              </Alert>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
