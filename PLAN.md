# Stamp Project Plan

## 1. Project Goal

Build a browser-based application that converts a monochrome SVG into a printable stamp face STL.

The final product consists of two separate printable parts:

1. A generated stamp face
2. A fixed reusable stamp handle

The stamp face will include:

* a static base,
* a raised SVG relief,
* and a connector compatible with the fixed handle.

All geometry generation should run client-side.

---

## 2. Core Output

The application will generate:

```text
stamp-face.stl
stamp-handle.stl
```

The handle STL will remain static and will be stored under:

```text
src/assets/
```

The generated stamp face will contain:

```text
2 mm static base
+
2 mm raised SVG relief
+
fixed handle connector
```

The user will print both parts separately and assemble them after printing.

---

## 3. Fixed Project Constraints

The first version will use fixed dimensions.

Example configuration:

```ts
export const STAMP_DIMENSIONS = {
  width: 50,
  height: 30,
  baseThickness: 2,
  reliefHeight: 2,
  safeMargin: 2,
} as const;
```

The SVG will automatically scale to fit inside the usable stamp area while preserving its aspect ratio.

The user will not be able to modify the stamp dimensions in the MVP.

---

## 4. User Flow

```text
1. Upload SVG
2. Validate SVG
3. Extract filled geometry
4. Scale and center geometry
5. Mirror horizontally
6. Generate 2 mm relief
7. Merge relief with static base
8. Add the handle connector
9. Preview the result
10. Validate the final mesh
11. Export stamp-face.stl
12. Download the static stamp-handle.stl
```

---

## 5. SVG Input Rules

The MVP will support monochrome SVG files with filled closed paths.

Supported input:

* closed paths,
* filled shapes,
* compound paths,
* holes,
* `fill-rule="evenodd"`,
* multiple filled elements.

Unsupported input:

* raster images,
* embedded images,
* filters,
* clipping masks,
* patterns,
* gradients,
* unresolved text elements,
* open paths,
* stroke-only elements.

Text and strokes must be converted to outlines before upload.

Unsupported SVG features should produce a clear validation message instead of silently failing.

---

## 6. SVG Processing Pipeline

The SVG pipeline will perform the following operations:

```text
Parse
→ Validate
→ Normalize
→ Extract Shapes
→ Calculate Bounds
→ Scale
→ Center
→ Mirror
→ Extrude
```

### Scale Calculation

```ts
const scale = Math.min(
  usableWidth / svgBounds.width,
  usableHeight / svgBounds.height,
);
```

The result must remain inside the safe margin.

### Centering

After scaling, the geometry will be translated to the center of the stamp surface.

### Mirroring

The geometry must be mirrored horizontally before extrusion because the printed stamp impression reverses the design.

Mirroring should be enabled by default.

---

## 7. Stamp Face Geometry

The stamp face consists of three logical layers:

```text
Raised SVG relief
Static base
Handle connector
```

### Relief

The SVG geometry will be extruded by:

```text
2 mm
```

### Base

The base will have a fixed thickness of:

```text
2 mm
```

The base shape may initially be rectangular and can later support additional formats.

### Boolean Overlap

The relief should slightly overlap the base before the union operation.

Example:

```ts
export const BOOLEAN_OVERLAP = 0.08;
```

The relief starts slightly below the top of the base:

```text
Base top: 2.00 mm
Relief start: 1.92 mm
```

This improves boolean reliability and avoids disconnected surfaces.

---

## 8. Handle Connection

The stamp handle will be reusable.

The recommended connector is a dovetail or sliding connection.

```text
Stamp Handle
└── Male connector

Stamp Face
└── Female connector
```

Advantages:

* no glue required,
* reusable handle,
* replaceable stamp faces,
* predictable assembly,
* easier tolerance control.

Initial tolerances:

```text
FDM:   0.25–0.35 mm per side
Resin: 0.10–0.20 mm per side
```

The connector area should include additional local support thickness so the 2 mm base is not weakened excessively.

---

## 9. Geometry Technology

Recommended stack:

```text
Three.js
Manifold-3D WASM
Web Worker
```

### Three.js

Three.js will be used for:

* scene rendering,
* lighting,
* camera control,
* 3D preview,
* SVG shape visualization,
* user interaction.

### Manifold-3D

Manifold-3D will be used for:

* solid generation,
* boolean union,
* boolean subtraction,
* mesh cleanup,
* manifold validation,
* STL export preparation.

Three.js should not be used as the source of truth for final boolean geometry.

### Web Worker

CPU-intensive geometry operations should run in a Web Worker.

The worker will handle:

* SVG conversion,
* extrusion,
* boolean operations,
* mesh validation,
* STL generation.

The main thread will handle:

* UI state,
* upload interaction,
* progress state,
* preview rendering,
* download actions.

---

## 10. Proposed Project Structure

```text
src/
├── app/
│   └── page.tsx
├── assets/
│   ├── example.svg
│   └── stamp-handle.stl
├── components/
│   ├── common/
│   │   ├── file-dropzone.tsx
│   │   ├── loading-state.tsx
│   │   ├── validation-message.tsx
│   │   └── download-button.tsx
│   └── ui/
├── features/
│   └── stamp/
│       ├── components/
│       │   ├── stamp-editor.tsx
│       │   ├── stamp-preview.tsx
│       │   ├── svg-upload-panel.tsx
│       │   ├── validation-panel.tsx
│       │   └── export-panel.tsx
│       ├── hooks/
│       │   └── use-stamp-generator.ts
│       ├── models/
│       │   ├── stamp-configuration.ts
│       │   ├── stamp-generation-state.ts
│       │   └── stamp-validation.ts
│       └── constants/
│           └── stamp-constants.ts
├── geometry/
│   ├── adapters/
│   │   ├── manifold-adapter.ts
│   │   └── three-adapter.ts
│   ├── svg/
│   │   ├── parse-svg.ts
│   │   ├── validate-svg.ts
│   │   ├── normalize-svg.ts
│   │   ├── calculate-svg-bounds.ts
│   │   ├── scale-svg-shapes.ts
│   │   ├── center-svg-shapes.ts
│   │   └── mirror-svg-shapes.ts
│   ├── solids/
│   │   ├── create-stamp-base.ts
│   │   ├── create-svg-relief.ts
│   │   ├── create-handle-connector.ts
│   │   └── combine-stamp-solids.ts
│   ├── validation/
│   │   ├── validate-manifold.ts
│   │   └── validate-printability.ts
│   └── export/
│       └── export-stl.ts
├── workers/
│   ├── geometry.worker.ts
│   └── geometry-worker.types.ts
├── types/
│   ├── geometry.ts
│   ├── svg.ts
│   └── stl.ts
└── lib/
    └── download-file.ts
```

---

## 11. Core Domain Models

All geometry and worker contracts must be explicitly typed.

Suggested models:

```ts
export type StampConfiguration = {
  readonly width: number;
  readonly height: number;
  readonly baseThickness: number;
  readonly reliefHeight: number;
  readonly safeMargin: number;
  readonly connectorTolerance: number;
};

export type SvgBounds = {
  readonly minX: number;
  readonly minY: number;
  readonly maxX: number;
  readonly maxY: number;
  readonly width: number;
  readonly height: number;
};

export type GeometryValidationIssue = {
  readonly code: GeometryValidationCode;
  readonly message: string;
  readonly severity: "warning" | "error";
};

export type StampGenerationResult =
  | {
      readonly success: true;
      readonly stl: ArrayBuffer;
    }
  | {
      readonly success: false;
      readonly issues: readonly GeometryValidationIssue[];
    };
```

---

## 12. Worker Contract

Worker messages should use discriminated unions.

```ts
export type GeometryWorkerRequest =
  | {
      readonly type: "generate-stamp";
      readonly svg: string;
      readonly configuration: StampConfiguration;
    }
  | {
      readonly type: "validate-svg";
      readonly svg: string;
    };

export type GeometryWorkerResponse =
  | {
      readonly type: "generation-complete";
      readonly stl: ArrayBuffer;
    }
  | {
      readonly type: "validation-complete";
      readonly issues: readonly GeometryValidationIssue[];
    }
  | {
      readonly type: "generation-error";
      readonly message: string;
    };
```

Only serializable values should cross the worker boundary.

---

## 13. UI Components

The page should contain four main areas:

```text
SVG Upload
Validation
3D Preview
Export
```

### SVG Upload

Responsibilities:

* drag and drop,
* file picker,
* file size validation,
* file extension validation,
* reset action.

### Validation Panel

Displays:

* unsupported features,
* empty SVG,
* open paths,
* missing filled regions,
* invalid dimensions,
* small printable details,
* geometry errors.

### 3D Preview

Displays:

* base,
* raised relief,
* connector,
* orbit controls,
* loading state,
* generated geometry.

Optional preview modes:

```text
Stamp Geometry
Printed Impression
```

### Export Panel

Provides:

* Generate Stamp Face
* Download Stamp Face STL
* Download Handle STL
* Reset

---

## 14. Printability Validation

The first version should include basic printability checks.

Suggested thresholds:

```text
Minimum positive width: 0.8 mm
Minimum negative gap:   0.8 mm
Minimum isolated area:  1.0 mm
Safe edge margin:       2.0 mm
```

These checks may initially generate warnings rather than block export.

Blocking errors should include:

* invalid SVG,
* no filled geometry,
* failed extrusion,
* failed boolean operation,
* non-manifold final mesh,
* empty STL output.

---

## 15. Error Handling

Expected validation problems should return structured validation results.

Unexpected failures should preserve the original cause internally.

User-facing messages should remain clear.

Examples:

```text
This SVG does not contain any filled paths.
Convert strokes to outlines before uploading.
Some shapes are too small to print reliably.
The generated mesh is not manifold.
Stamp generation failed during the union operation.
```

The UI should never display raw stack traces or internal WASM errors.

---

## 16. Asset Handling

Static project assets:

```text
src/assets/example.svg
src/assets/stamp-handle.stl
```

The example SVG will be used for:

* the initial preview,
* development testing,
* geometry regression tests,
* demonstrating expected input structure.

The handle STL will be downloaded without modification.

---

## 17. MVP Milestones

### Phase 1 — Project Foundation

* install required dependencies,
* add required shadcn/ui components,
* define folder structure,
* define domain models,
* define constants,
* add example SVG and handle STL.

### Phase 2 — SVG Input

* implement upload UI,
* parse SVG,
* validate supported elements,
* extract filled shapes,
* calculate bounds,
* scale and center shapes,
* mirror geometry.

### Phase 3 — Geometry Generation

* create static base,
* extrude SVG relief,
* create connector,
* perform boolean operations,
* validate final solid.

### Phase 4 — Worker Integration

* move geometry operations into Web Worker,
* define typed request and response contracts,
* add progress and error states,
* prevent UI blocking.

### Phase 5 — Preview

* create Three.js scene,
* render generated geometry,
* add camera controls,
* show base, relief, and connector,
* add loading and empty states.

### Phase 6 — STL Export

* serialize final solid,
* create STL output,
* download generated stamp face,
* download static handle STL.

### Phase 7 — Validation and Testing

* test SVG parsing,
* test bounds,
* test scaling,
* test centering,
* test mirroring,
* test hole preservation,
* test extrusion height,
* test base thickness,
* test boolean union,
* test manifold validation,
* test worker communication,
* test unsupported SVG rejection.

---

## 18. Definition of Done

The MVP is complete when:

* a valid monochrome SVG can be uploaded,
* filled geometry is extracted correctly,
* holes are preserved,
* the SVG is scaled and centered,
* the design is mirrored,
* a 2 mm relief is generated,
* the relief is merged with a 2 mm base,
* the handle connector is included,
* the final mesh is manifold,
* the result is visible in the 3D preview,
* `stamp-face.stl` can be downloaded,
* the static handle STL can be downloaded,
* Biome passes,
* TypeScript passes,
* relevant tests pass,
* no lint or type errors are suppressed.
