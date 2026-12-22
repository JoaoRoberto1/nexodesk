import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { seedE2E } from "./seed-e2e.mjs";

const root = realpathSync(fileURLToPath(new URL("..", import.meta.url)));
const mode = process.env.E2E_SERVER_MODE ?? "development";
const runId = process.env.NEXODESK_E2E_RUN_ID ?? randomUUID();
const testRoot = path.join(root, ".e2e");
const runDirectory = path.join(testRoot, `run-${runId}`);

async function main() {
  if (realpathSync(process.cwd()) !== root) {
    throw new Error("Run E2E tests from the NexoDesk repository root.");
  }
  if (!/^[a-f0-9-]{36}$/.test(runId) || !["development", "production"].includes(mode)) {
    throw new Error("Invalid E2E run identifier or server mode.");
  }
  mkdirSync(testRoot, { recursive: true });
  if (realpathSync(testRoot) !== testRoot) {
    throw new Error("The E2E directory cannot redirect outside the repository.");
  }
  // No recursive flag: an existing run is never reused or overwritten.
  mkdirSync(runDirectory);

  Object.assign(process.env, {
    NODE_ENV: mode,
    NEXODESK_E2E: "1",
    NEXODESK_DATA_DIR: path.join(runDirectory, "data"),
    // Turbopack resolves this as a project-relative URL, including on Windows.
    NEXODESK_E2E_TSCONFIG: path.relative(root, path.join(runDirectory, "tsconfig.json")).split(path.sep).join("/"),
    SESSION_SECRET: "nexodesk-e2e-only-not-for-deployment",
    NEXT_PUBLIC_DISABLE_COMPLAINTS: "false",
    NEXT_PUBLIC_DISABLE_IT_TICKETS: "false",
    NEXT_PUBLIC_DISABLE_MAINTENANCE_TICKETS: "false",
    COMPANY_NAME: "Empresa de Teste",
    COMPANY_CNPJ: "",
    COMPANY_ADDRESS: "",
    COMPANY_PHONE: "",
  });

  const nextEnv = path.join(root, "next-env.d.ts");
  if (existsSync(nextEnv)) {
    writeFileSync(path.join(runDirectory, "next-env.before.txt"), readFileSync(nextEnv));
  }
  writeFileSync(path.join(runDirectory, "tsconfig.json"), JSON.stringify({
    extends: "../../tsconfig.json",
    compilerOptions: {
      baseUrl: "../..",
      paths: { "@/*": ["./*"] },
      tsBuildInfoFile: "./types.tsbuildinfo",
    },
    include: ["../../next-env.d.ts", "../../**/*.ts", "../../**/*.tsx", "../../**/*.mts"],
    exclude: ["../../node_modules", "../../.e2e", "../../.next", "../../.next-e2e"],
  }, null, 2));
  await seedE2E(runDirectory);
  writeFileSync(path.join(testRoot, "latest-run.json"), JSON.stringify({
    runId, mode, dataDirectory: process.env.NEXODESK_DATA_DIR,
  }, null, 2));
  console.log(`E2E database: ${path.relative(root, process.env.NEXODESK_DATA_DIR)}`);

  if (mode === "production") await next(["build"]);
  await next([mode === "production" ? "start" : "dev", "--hostname", "127.0.0.1", "--port", "3101"]);
}

function next(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), ...args], {
      cwd: root, env: process.env, stdio: "inherit", windowsHide: true,
    });
    const stop = () => child.kill("SIGTERM");
    process.once("SIGINT", stop);
    process.once("SIGTERM", stop);
    child.once("error", reject);
    child.once("exit", (code, signal) => {
      process.removeListener("SIGINT", stop);
      process.removeListener("SIGTERM", stop);
      if (code === 0 || signal === "SIGTERM") resolve();
      else reject(new Error(`Next.js ${args[0]} exited with code ${code}.`));
    });
  });
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
