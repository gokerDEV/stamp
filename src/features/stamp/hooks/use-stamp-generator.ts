// src/features/stamp/hooks/use-stamp-generator.ts
import { useCallback, useEffect, useRef, useState } from "react";
import { calculateSvgBounds } from "../../../geometry/svg/calculate-svg-bounds";
import { extractPolygonsFromSvg, parseSvg } from "../../../geometry/svg/parse-svg";
import type {
  GeometryWorkerRequest,
  GeometryWorkerResponse,
} from "../../../workers/geometry-worker.types";
import type { StampConfiguration } from "../models/stamp-configuration";
import type { StampGenerationResult } from "../models/stamp-generation-state";
import type { GeometryValidationIssue } from "../models/stamp-validation";

export function useStampGenerator() {
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [svgFileName, setSvgFileName] = useState<string | null>(null);
  const [generationState, setGenerationState] = useState<
    "idle" | "parsing" | "generating" | "success" | "error"
  >("idle");
  const [result, setResult] = useState<StampGenerationResult | null>(null);
  const [validationIssues, setValidationIssues] = useState<
    GeometryValidationIssue[]
  >([]);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    // Initialize worker
    workerRef.current = new Worker(
      new URL("../../../workers/geometry.worker.ts", import.meta.url),
    );
    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const reset = useCallback(() => {
    setSvgContent(null);
    setSvgFileName(null);
    setGenerationState("idle");
    setResult(null);
    setValidationIssues([]);
  }, []);

  const loadSvgString = useCallback((text: string, fileName: string) => {
    setGenerationState("parsing");
    setValidationIssues([]);
    setSvgFileName(fileName);

    try {
      const svgElement = parseSvg(text);

      if (!svgElement) {
        setValidationIssues([
          {
            code: "empty_svg",
            message: "Invalid or empty SVG content.",
            severity: "error",
          },
        ]);
        setGenerationState("error");
        return;
      }

      setSvgContent(text);
      setGenerationState("idle");
    } catch (e) {
      setValidationIssues([
        {
          code: "unsupported_elements",
          message: "Failed to parse SVG content.",
          severity: "error",
        },
      ]);
      setGenerationState("error");
    }
  }, []);

  const loadSvg = useCallback(async (file: File) => {
    try {
      const text = await file.text();
      loadSvgString(text, file.name);
    } catch (e) {
      setValidationIssues([
        {
          code: "unsupported_elements",
          message: "Failed to read file.",
          severity: "error",
        },
      ]);
      setGenerationState("error");
    }
  }, [loadSvgString]);

  const generateStamp = useCallback(
    async (config: StampConfiguration) => {
      if (!svgContent || !workerRef.current) return;

      setGenerationState("generating");
      setValidationIssues([]);
      setResult(null);

      try {
        const svgElement = parseSvg(svgContent);
        if (!svgElement) {
          throw new Error("Invalid SVG content");
        }
        
        const svgBounds = calculateSvgBounds(svgElement);
        const polygons = extractPolygonsFromSvg(svgContent);

        const request: GeometryWorkerRequest = {
          type: "generate-stamp",
          svg: svgContent,
          polygons,
          svgBounds,
          configuration: config,
        };

        workerRef.current.onmessage = (
          e: MessageEvent<GeometryWorkerResponse>,
        ) => {
          const response = e.data;
          if (response.type === "generation-complete") {
            setResult({
              success: true,
              stl: response.stl,
            });
            setGenerationState("success");
          } else if (response.type === "validation-complete") {
            setValidationIssues([...response.issues]);
            setGenerationState("error");
          } else if (response.type === "generation-error") {
            setValidationIssues([
              {
                code: "generation_failed",
                message: response.message,
                severity: "error",
              },
            ]);
            setGenerationState("error");
          }
        };

        workerRef.current.onerror = (error) => {
          setValidationIssues([
            {
              code: "generation_failed",
              message: `Worker error: ${error.message}`,
              severity: "error",
            },
          ]);
          setGenerationState("error");
        };

        workerRef.current.postMessage(request);
      } catch (e) {
        setValidationIssues([
          {
            code: "generation_failed",
            message: "Failed to prepare stamp geometry.",
            severity: "error",
          },
        ]);
        setGenerationState("error");
      }
    },
    [svgContent],
  );

  return {
    svgContent,
    svgFileName,
    generationState,
    result,
    validationIssues,
    loadSvg,
    loadSvgString,
    generateStamp,
    reset,
  };
}
