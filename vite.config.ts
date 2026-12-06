/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Split large/stable dependencies into their own cacheable chunks instead of
// one big bundle. Returning null leaves a module (our own code) to Rolldown's
// default chunking.
function vendorChunk(id: string): string | null {
  if (!id.includes("node_modules")) return null;
  if (id.includes("@firebase") || id.includes("firebase")) return "firebase";
  if (id.includes("@sentry")) return "sentry";
  if (
    id.includes("/react/") ||
    id.includes("/react-dom/") ||
    id.includes("scheduler")
  )
    return "react";
  return "vendor";
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Keep the output dir as `build` so Firebase Hosting config and the
    // deploy workflows continue to work unchanged.
    outDir: "build",
    // The firebase chunk is about 580 kB minified (175 kB gzip) since
    // Firebase 13. It's a stable, separately cached chunk, so the default
    // 500 kB warning is raised just above it rather than splitting the SDK.
    chunkSizeWarningLimit: 650,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: vendorChunk }],
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    css: false,
  },
});
