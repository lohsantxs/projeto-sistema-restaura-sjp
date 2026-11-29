import { loadEnvFile } from "node:process";
import { defineConfig } from "vitest/config";
import fs from "node:fs";

if (fs.existsSync(".env")) {
    loadEnvFile(".env");
}

export default defineConfig({
    test: {
        include: ["tests/**/*.test.ts"],
        coverage: {
            provider: "v8",
            reporter: ["text", "html"],
            include: ["src/**/*.ts"],
            exclude: ["src/server.ts", "src/config/**"],
            thresholds: {
                lines: 60,
                functions: 60,
                branches: 60,
                statements: 60,
            },
        },
    },
});
