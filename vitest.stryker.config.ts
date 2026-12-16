import { defineConfig } from "vitest/config";
import { parseEnv } from "node:util";
import { readFileSync } from "node:fs";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    include: ["src/**/*.spec.ts", "test/int/**/*.int-spec.ts"],
    fileParallelism: false,
    env: parseEnv(readFileSync(".test.env", "utf8")),
  },
});
