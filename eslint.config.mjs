import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".crew-build/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".open-next/**",
    ".wrangler/**",
    ".migration/**",
    // Standalone Node maintenance scripts (CommonJS, run via `node`). These
    // are not application code and are intentionally outside the app's
    // "use client"/ESM conventions.
    "tools/**",
  ]),
]);

export default eslintConfig;
