/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Split large/stable dependencies into their own cacheable chunks instead of
// one big bundle. Returning null leaves a module (our own code) to Rolldown's
// default chunking.
function vendorChunk(id: string): string | null {
  if (!id.includes("node_modules")) return null;
  // Firestore gets its own chunk: only the lazily loaded chat imports it, so
  // the sign-in screen loads just the app and Auth parts of Firebase.
  if (
    id.includes("@firebase/firestore") ||
    id.includes("/firebase/firestore") ||
    id.includes("@firebase/webchannel-wrapper")
  )
    return "firestore";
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
