import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    projects: [
      { extends: true, test: { name: "unit", include: ["tests/unit/**/*.test.ts"] } },
      // Talks to a running Supabase stack (`npx supabase start`).
      { extends: true, test: { name: "rls", include: ["tests/rls/**/*.test.ts"], testTimeout: 20_000 } },
    ],
  },
});
