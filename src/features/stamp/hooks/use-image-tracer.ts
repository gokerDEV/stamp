import { useState, useEffect, useCallback } from "react";
import { traceDataUrl, type TraceDataUrlOptions } from "@cadit-app/potrace-ts";

// Because @cadit-app/potrace-ts doesn't export getSVG directly on traceDataUrl response in older versions if it's not array?
// Wait, traceDataUrl returns Path[]. We can use getSVG(paths, 1) to convert them.
import { getSVG } from "@cadit-app/potrace-ts";

export interface ImageTracerState {
  file: File | null;
  previewUrl: string | null;
  svgString: string | null;
  isProcessing: boolean;
  threshold: number;
  invert: boolean;
}

export function useImageTracer() {
  const [state, setState] = useState<ImageTracerState>({
    file: null,
    previewUrl: null,
    svgString: null,
    isProcessing: false,
    threshold: -1, // -1 means auto-threshold in potrace-ts
    invert: false,
  });

  const setFile = useCallback((file: File | null) => {
    setState((prev) => {
      if (prev.previewUrl) {
        URL.revokeObjectURL(prev.previewUrl);
      }
      return {
        ...prev,
        file,
        previewUrl: file ? URL.createObjectURL(file) : null,
        svgString: null,
        isProcessing: file ? true : false,
      };
    });
  }, []);

  const setThreshold = useCallback((threshold: number) => {
    setState((prev) => ({ ...prev, threshold, isProcessing: true }));
  }, []);

  const setInvert = useCallback((invert: boolean) => {
    setState((prev) => ({ ...prev, invert, isProcessing: true }));
  }, []);

  useEffect(() => {
    let isActive = true;

    async function processImage() {
      if (!state.file) return;

      try {
        // Read file as Data URL
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(state.file!);
        });

        if (!isActive) return;

        // Run tracing
        const options: TraceDataUrlOptions = {
          threshold: state.threshold,
          invert: state.invert,
          blackOnWhite: !state.invert, // potrace uses blackOnWhite to mean trace dark pixels. If invert is true, trace light pixels.
          optcurve: true,
          turdsize: 2,
        };

        // Note: traceDataUrl might be heavy and block the main thread.
        // For a full production app, this should be in a Web Worker, 
        // but for now we run it directly.
        const paths = traceDataUrl(dataUrl, options);
        let svg = getSVG(paths, 1);

        // potrace-ts doesn't add viewBox, which breaks responsive scaling
        const match = svg.match(/width="(\d+)" height="(\d+)"/);
        if (match) {
          const w = match[1];
          const h = match[2];
          svg = svg.replace('<svg ', `<svg viewBox="0 0 ${w} ${h}" `);
        }

        if (isActive) {
          setState((prev) => ({
            ...prev,
            svgString: svg,
            isProcessing: false,
          }));
        }
      } catch (err) {
        console.error("Tracing failed:", err);
        if (isActive) {
          setState((prev) => ({ ...prev, isProcessing: false, svgString: null }));
        }
      }
    }

    if (state.isProcessing && state.file) {
      // Small timeout to allow React to render loading state before blocking main thread
      const timeout = setTimeout(() => {
        processImage();
      }, 50);
      return () => clearTimeout(timeout);
    }

    return () => {
      isActive = false;
    };
  }, [state.file, state.threshold, state.invert, state.isProcessing]);

  return {
    ...state,
    setFile,
    setThreshold,
    setInvert,
  };
}
