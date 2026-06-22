// src/geometry/adapters/manifold-adapter.ts
import Module, { type ManifoldToplevel } from "manifold-3d";

export type ManifoldModule = ManifoldToplevel;
export type ManifoldT = InstanceType<ManifoldModule["Manifold"]>;

let manifoldPromise: Promise<ManifoldModule> | null = null;

export function getManifold(): Promise<ManifoldModule> {
  if (!manifoldPromise) {
    // Manifold-3d exposes a default export function that returns a promise of the module.
    manifoldPromise = Module().then((m) => {
      m.setup();
      return m;
    });
  }
  return manifoldPromise;
}
