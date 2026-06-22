# Potrace Integration Plan

## 1. Goal
To prevent topologial errors and support a wider range of user inputs, we will transition the stamp generation pipeline to process **raster images (PNG, JPG)** or convert messy SVGs to images first. By thresholding these images and automatically tracing them into clean, non-intersecting vector paths (using a Potrace-like algorithm), we guarantee that the Manifold 3D engine receives mathematically perfect topological data.

## 2. Proposed Architecture
Instead of relying on the user's vector file structure, the new pipeline will be:
`Image Upload -> HTML Canvas (Grayscale & Threshold) -> Trace to SVG -> Manifold Extrude`

### A. Image Upload & Canvas Processing
- Extend the dropzone to accept `image/png` and `image/jpeg`.
- Load the image onto a hidden `<canvas>` (optionally scaling it down if it's too large, to maintain performance).
- Extract the `ImageData` and apply a **Threshold Filter** (converting pixels to pure black or white).

### B. Browser-based Tracing
- Integrate a client-side tracing library (such as a JS/WASM port of `potrace` or `imagetracerjs`).
- Convert the binary black/white pixel data into a single, clean SVG `<path>` with proper winding rules.

### C. UI Additions
- **Threshold Slider**: Allow the user to adjust the black/white cutoff (0-255), which controls how thick or thin the resulting stamp lines are.
- **Invert Toggle**: Let the user swap black and white (deciding whether the dark parts or light parts of the image are raised).
- **2D Trace Preview**: Show the live 2D output of the traced SVG so the user can perfect the threshold before generating the 3D model.

## 3. Implementation Phases

- **Phase 1 - Tooling**: Research and install the best browser-compatible tracing library using `bun`. (Candidate: `potrace` browser port or `imagetracerjs`).
- **Phase 2 - Image Processor**: Build a utility class/hook to handle Canvas drawing, image scaling, and thresholding pixel manipulation.
- **Phase 3 - Tracer Service**: Implement the logic to feed `ImageData` into the tracer and parse the resulting SVG string.
- **Phase 4 - UI Updates**: Create the `ImageTracerPanel` with the Threshold slider, Invert toggle, and 2D Trace preview.
- **Phase 5 - 3D Integration**: Connect the generated, clean SVG string to our existing `useStampGenerator` worker and verify the extrusion.
