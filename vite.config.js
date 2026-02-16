import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  assetsInclude: ["**/*.vert", "**/*.frag"],
  build: {
    target: "esnext",
    rollupOptions: {
      output: {
        entryFileNames: "prophets-eye.js",
        assetFileNames: "prophets-eye.[ext]",
        manualChunks: {
          three: ["three"],
          r3f: ["@react-three/fiber", "@react-three/postprocessing"],
          web3: ["wagmi", "viem"],
        },
      },
    },
  },
});
