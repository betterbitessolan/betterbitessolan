// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const immutableAssetHeaders = {
  headers: { "cache-control": "public, max-age=31536000, immutable" },
};
// Nitro forwards these standard route rules to the Node and hosted builds.
const nitroOptions = {
  output: {},
  routeRules: {
    "/assets/**": immutableAssetHeaders,
    "/site-assets/**": immutableAssetHeaders,
  },
};

export default defineConfig({
  nitro: nitroOptions,
  tanstackStart: {
    // Keep route components, including admin, checkout and subscription UI,
    // out of the common homepage chunk.
    router: { autoCodeSplitting: true },
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
