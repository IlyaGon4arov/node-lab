import { defineConfig } from "vitest/config";
import { parseEnv } from "node:util";
import { readFileSync } from "node:fs";

const testEnv = parseEnv(readFileSync(".test.env", "utf8"));

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: "./",
    projects: [
      {
        extends: true,
        test: {
          name: "smoke",
          include: ["test/smoke/**/*.smoke-spec.ts"],
          env: testEnv,
        },
      },
      {
        extends: true,
        test: { name: "unit", include: ["src/**/*.spec.ts"] },
      },
      {
        extends: true,
        test: {
          name: "int",
          include: ["test/int/**/*.int-spec.ts"],
          fileParallelism: false,
          env: testEnv,
        },
      },
      {
        extends: true,
        test: {
          name: "e2e",
          include: ["test/e2e/**/*.e2e-spec.ts"],
          fileParallelism: false,
          env: testEnv,
        },
      },
    ],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: [
        "src/main.ts",
        "src/**/*.module.ts",
        "src/**/*.dto.ts",
        "src/**/index.ts",
        "src/**/*.d.ts",
        "src/**/*.type.ts",
        "src/**/*.spec.ts",
      ],
      reporter: ["text", "html"],
      thresholds: {
        "src/modules/users/users.service.ts": { branches: 100, lines: 100, functions: 100 },
      },
    },
  },
});
