import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export default function teardown() {
  const runId = process.env.NEXODESK_E2E_RUN_ID;
  if (!runId || !/^[a-f0-9-]{36}$/.test(runId)) return;
  const nextEnv = path.join(process.cwd(), "next-env.d.ts");
  const before = path.join(process.cwd(), ".e2e", `run-${runId}`, "next-env.before.txt");
  // Next always writes this ignored declaration in the project root. Restore
  // its original preview references only if they still point at the E2E build.
  if (existsSync(before) && existsSync(nextEnv) && readFileSync(nextEnv, "utf8").includes(".next-e2e/")) {
    writeFileSync(nextEnv, readFileSync(before));
  }
}
