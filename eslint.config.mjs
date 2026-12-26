import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Legacy pages from the first version (incl. the /for/shark-flower gift).
  // The React Compiler rules added in Next 16 flag Math.random() in render here.
  // Kept as warnings so these pages stay untouched; new code must pass them.
  {
    files: [
      "src/app/page.tsx",
      "src/app/for/**",
      "src/components/AnimatedBackground.tsx",
      "src/components/ParticleSystem.tsx",
      "src/components/SharkFlowerCard.tsx",
    ],
    rules: {
      "react-hooks/purity": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "@next/next/no-location-assign-relative-destination": "warn",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
