import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    alias: {
      "@": `${import.meta.dirname}/src`,
      // Edge Functions import from esm.sh; tests run the same code on the npm build.
      "https://esm.sh/fflate@0.8.3": "fflate",
      "https://esm.sh/@supabase/supabase-js@2": "@supabase/supabase-js",
    },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}", "supabase/functions/**/*.test.ts"],
    environment: "node",
  },
})
