// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { ConfigEnv } from "vite";

const lovableConfig = defineConfig({
  // Disable Nitro so it does not conflict with @cloudflare/vite-plugin.
  nitro: false,
  tanstackStart: {
    server: { entry: "server" },
  },
});

export default async (env: ConfigEnv) => {
  const config = await lovableConfig(env);
  return {
    ...config,
    plugins: [
      cloudflare({ viteEnvironment: { name: "ssr" } }),
      ...(config.plugins ?? []),
    ],
  };
};
