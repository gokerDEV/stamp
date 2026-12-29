// src/workers/geometry.worker.ts
import { getManifold } from "../geometry/adapters/manifold-adapter";
import { exportStl } from "../geometry/export/export-stl";
import { combineStampSolids } from "../geometry/solids/combine-stamp-solids";
import { createHandleConnector } from "../geometry/solids/create-handle-connector";
import { createStampBase } from "../geometry/solids/create-stamp-base";
import { createSvgRelief } from "../geometry/solids/create-svg-relief";
import { validateManifold } from "../geometry/validation/validate-manifold";
import type {
  GeometryWorkerRequest,
  GeometryWorkerResponse,
} from "./geometry-worker.types";

self.onmessage = async (e: MessageEvent<GeometryWorkerRequest>) => {
  const request = e.data;

  try {
    if (request.type === "generate-stamp") {
      const m = await getManifold();
      m.setup(); // ensure initialized

      const base = createStampBase(m, request.configuration);
      const relief = createSvgRelief(
        m,
        request.polygons,
        request.configuration,
        request.svgBounds,
      );
      const connector =
        request.configuration.type === "stamp"
          ? createHandleConnector(m, request.configuration)
          : null;

      const finalSolid = combineStampSolids(m, base, relief, connector, request.configuration);

      const validationIssues = validateManifold(m, finalSolid);
      const errors = validationIssues.filter((i) => i.severity === "error");

      if (errors.length > 0) {
        const errorResponse: GeometryWorkerResponse = {
          type: "validation-complete",
          issues: validationIssues,
        };
        self.postMessage(errorResponse);
        return;
      }

      const stlBuffer = exportStl(m, finalSolid);

      const successResponse: GeometryWorkerResponse = {
        type: "generation-complete",
        stl: stlBuffer,
      };

      // Transfer the buffer for performance
      self.postMessage(successResponse, { transfer: [stlBuffer] });
    }
  } catch (error) {
    const errorResponse: GeometryWorkerResponse = {
      type: "generation-error",
      message:
        error instanceof Error
          ? error.message
          : "Unknown error in geometry worker",
    };
    self.postMessage(errorResponse);
  }
};
