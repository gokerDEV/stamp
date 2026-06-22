"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { STAMP_DIMENSIONS } from "../constants/stamp-constants";
import { useStampGenerator } from "../hooks/use-stamp-generator";
import { useImageTracer } from "../hooks/use-image-tracer";
import { downloadStaticStl, downloadStlBuffer } from "../utils/download-stl";
import { StampPreviewCanvas } from "./preview/stamp-preview-canvas";
import { SvgUploadPanel } from "./svg-upload-panel";

export function StampEditor() {
  const generator = useStampGenerator();
  const tracer = useImageTracer();

  const {
    svgContent,
    svgFileName,
    generationState,
    result,
    validationIssues,
    loadSvg,
    loadSvgString,
    generateStamp,
    reset,
  } = generator;

  const handleGenerate = () => {
    generateStamp(STAMP_DIMENSIONS);
  };

  const handleReset = () => {
    reset();
    tracer.setFile(null);
  };

  const handleFileSelect = (file: File) => {
    if (!file.name) {
      handleReset(); // Our hacky reset from SvgUploadPanel
      return;
    }
    
    if (file.type.startsWith("image/")) {
      tracer.setFile(file);
    } else {
      tracer.setFile(null);
      loadSvg(file);
    }
  };

  React.useEffect(() => {
    if (tracer.svgString && tracer.file) {
      loadSvgString(tracer.svgString, tracer.file.name + ".svg");
    }
  }, [tracer.svgString, tracer.file, loadSvgString]);

  const isGenerating =
    generationState === "generating" || generationState === "parsing";
  const hasErrors = validationIssues.some((i) => i.severity === "error");
  const canGenerate =
    svgContent && !hasErrors && !isGenerating && generationState !== "success";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-6xl mx-auto p-4 md:p-6">
      <div className="space-y-6">
        <SvgUploadPanel
          onFileSelect={handleFileSelect}
          svgFileName={svgFileName}
          validationIssues={validationIssues}
          generationState={generationState}
          tracer={tracer}
        />

        <Card>
          <CardHeader>
            <CardTitle>2. Export & Generate</CardTitle>
            <CardDescription>
              Generate the 3D printable STL files for your stamp.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isGenerating && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Processing geometry...</span>
                </div>
                <Progress value={undefined} className="w-full" />
              </div>
            )}

            <div className="flex flex-col space-y-3">
              <Button
                onClick={handleGenerate}
                disabled={!canGenerate}
                className="w-full"
              >
                {generationState === "success"
                  ? "Generated successfully!"
                  : "Generate Stamp Face"}
              </Button>

              {generationState === "success" && (
                <div className="flex space-x-3">
                  <Button
                    variant="secondary"
                    className="flex-1"
                    onClick={() => {
                      if (result?.success && result.stl) {
                        const name = svgFileName
                          ? svgFileName.replace(/\.svg$/i, "")
                          : "stamp";
                        downloadStlBuffer(result.stl, `${name}-face.stl`);
                      }
                    }}
                  >
                    Download Stamp Face
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() =>
                      downloadStaticStl("/stamp-handle.stl", "stamp-handle.stl")
                    }
                  >
                    Download Handle
                  </Button>
                </div>
              )}

              {(svgFileName || result) && (
                <Button
                  variant="ghost"
                  onClick={handleReset}
                  disabled={isGenerating}
                >
                  Start Over
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="h-full min-h-[500px] flex flex-col">
          <CardHeader>
            <CardTitle>Preview</CardTitle>
            <CardDescription>
              3D preview of the generated stamp.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 p-0 flex items-center justify-center bg-slate-100 dark:bg-slate-900 rounded-b-xl border-t overflow-hidden">
            <StampPreviewCanvas
              stlBuffer={result?.success ? result.stl : null}
              state={generationState}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
