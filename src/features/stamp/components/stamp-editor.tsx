"use client";

import React from "react";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Progress } from "../../../components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "../../../components/ui/tabs";
import { STAMP_DIMENSIONS } from "../constants/stamp-constants";
import { useStampGenerator } from "../hooks/use-stamp-generator";
import { useImageTracer } from "../hooks/use-image-tracer";
import { downloadStaticStl, downloadStlBuffer } from "../utils/download-stl";
import { StampPreviewCanvas } from "./preview/stamp-preview-canvas";
import { SvgUploadPanel } from "./svg-upload-panel";

import { useUploadHistory } from "../hooks/use-upload-history";

export interface StampEditorProps {
  /** Base URL prefix for `/example.png` and `/stamp-handle.stl` assets. */
  assetBasePath?: string;
}

export function StampEditor({ assetBasePath = "" }: StampEditorProps = {}) {
  const normalizedAssetBase = assetBasePath.replace(/\/+$/, "");
  const [mode, setMode] = React.useState<"stamp" | "mold">("stamp");
  const [size, setSize] = React.useState<number>(50);
  const generator = useStampGenerator();
  const tracer = useImageTracer();
  const historyManager = useUploadHistory();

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
    generateStamp({ 
      ...STAMP_DIMENSIONS, 
      width: size,
      height: size,
      type: mode
    });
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
    
    // Add to history
    historyManager.addToHistory(file);

    if (file.type.startsWith("image/")) {
      tracer.setFile(file);
    } else {
      tracer.setFile(null);
      loadSvg(file);
    }
  };

  // Auto-invert when switching to mold mode
  React.useEffect(() => {
    if (mode === "mold") {
      tracer.setInvert(true);
    } else {
      tracer.setInvert(false);
    }
  }, [mode, tracer.setInvert]);

  React.useEffect(() => {
    if (tracer.svgString && tracer.file) {
      loadSvgString(tracer.svgString, tracer.file.name + ".svg");
    }
  }, [tracer.svgString, tracer.file, loadSvgString]);

  const isGenerating =
    generationState === "generating" || generationState === "parsing";
  const hasErrors = validationIssues.some((i) => i.severity === "error");
  const canGenerate =
    svgContent && !hasErrors && !isGenerating;

  return (
    <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2">
      <div className="space-y-6">
        <SvgUploadPanel
          onFileSelect={handleFileSelect}
          svgFileName={svgFileName}
          validationIssues={validationIssues}
          generationState={generationState}
          tracer={tracer}
          historyManager={historyManager}
          assetBasePath={normalizedAssetBase}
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

            <div className="flex flex-col space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Size
                </label>
                <Tabs
                  defaultValue="50"
                  value={size.toString()}
                  onValueChange={(v) => setSize(parseInt(v, 10))}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="30">3 cm</TabsTrigger>
                    <TabsTrigger value="50">5 cm</TabsTrigger>
                    <TabsTrigger value="80">8 cm</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Mode
                </label>
                <Tabs
                  defaultValue="stamp"
                  value={mode}
                  onValueChange={(v) => setMode(v as "stamp" | "mold")}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="stamp">Stamp Mode</TabsTrigger>
                    <TabsTrigger value="mold">Mold Mode</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!canGenerate}
                className="w-full"
              >
                {generationState === "success"
                  ? (mode === "stamp" ? "Re-generate Stamp Face" : "Re-generate Casting Mold")
                  : mode === "stamp" ? "Generate Stamp Face" : "Generate Casting Mold"}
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
                          : mode;
                        downloadStlBuffer(result.stl, `${name}-${mode}.stl`);
                      }
                    }}
                  >
                    Download {mode === "stamp" ? "Stamp Face" : "Mold"}
                  </Button>
                  {mode === "stamp" && (
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() =>
                        downloadStaticStl(
                          `${normalizedAssetBase}/stamp-handle.stl`,
                          "stamp-handle.stl",
                        )
                      }
                    >
                      Download Handle
                    </Button>
                  )}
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
          <CardContent className="flex flex-1 items-center justify-center overflow-hidden rounded-b-xl border-t bg-muted/30 p-0">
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
