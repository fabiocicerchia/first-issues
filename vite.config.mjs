import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The app is served from https://fabiocicerchia.github.io/first-issues/, so
// every emitted asset URL has to carry that prefix. This is the `homepage`
// field CRA used, moved to where Vite reads it.
export default defineConfig({
  base: "/first-issues/",
  // React 16 predates react/jsx-runtime, so the automatic runtime plugin-react
  // defaults to cannot resolve. Classic is correct here and costs nothing —
  // every file already imports React, having been written for CRA.
  //
  // Staying on React 16 is deliberate: @material-ui v4 does not support React
  // 18, and this change is about retiring react-scripts, not rewriting the UI.
  plugins: [react({ jsxRuntime: "classic" })],
  build: {
    // CRA wrote to build/; keep that so any deploy step pointed at it still
    // works, rather than silently publishing nothing from a renamed dist/.
    outDir: "build",
  },
  server: {
    // The GitHub OAuth app's callback is registered against port 3000.
    port: 3000,
    strictPort: true,
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.js",
  },
});
