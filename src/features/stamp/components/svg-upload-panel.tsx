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
                <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Examples</div>
                <div className="flex gap-2 overflow-x-auto pb-2 snap-x">
                  {EXAMPLES.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleLoadExample(item)}
                      className="flex-shrink-0 relative w-16 h-16 rounded-md border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-orange-500 transition-colors snap-start"
                      title={item.name}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {historyManager.history.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Recent Uploads</div>
                <div className="flex gap-2 overflow-x-auto pb-2 snap-x">
                  {historyManager.history.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        historyManager.loadHistoryItem(item).then(onFileSelect);
                      }}
                      className="flex-shrink-0 relative w-16 h-16 rounded-md border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-orange-500 transition-colors snap-start"
                      title={item.name}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.dataUrl} alt={item.name} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between p-4 border rounded-lg bg-slate-50 dark:bg-slate-900">
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              <span className="font-medium text-sm truncate max-w-[200px]">
                {svgFileName}
              </span>
            </div>
            <button
              onClick={() => onFileSelect(new File([], ""))} // Hacky reset, actual reset handled in parent
              className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline"
            >
              Change file
            </button>
          </div>
        )}

        {tracer.file && (
          <div className="mt-4 p-4 border rounded-lg bg-slate-50 dark:bg-slate-900 space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              <Settings2 className="w-4 h-4" />
              Image Trace Settings
            </div>
            
            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-slate-500">Threshold</Label>
                  <span className="text-xs text-slate-500">{tracer.threshold === -1 ? "Auto" : tracer.threshold}</span>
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
                <Label htmlFor="invert-trace" className="text-xs text-slate-500">Invert Colors</Label>
                <Switch
                  id="invert-trace"
                  checked={tracer.invert}
                  onCheckedChange={tracer.setInvert}
                  disabled={tracer.isProcessing}
                />
              </div>
            </div>

            {tracer.isProcessing && (
              <div className="text-xs text-slate-500 animate-pulse">Tracing image...</div>
            )}
            
            {!tracer.isProcessing && tracer.svgString && (
              <div className="mt-4 border rounded overflow-hidden bg-white dark:bg-slate-950 p-2 max-h-[150px] flex items-center justify-center">
                <div 
                  className="w-full h-full [&>svg]:w-full [&>svg]:h-full [&>svg]:max-h-[130px] [&>svg]:object-contain" 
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
