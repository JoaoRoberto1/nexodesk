import { existsSync, realpathSync } from "node:fs";
import { register } from "node:module";
import path from "node:path";

// Only called by e2e-server after it creates a new, empty run directory.
export async function seedE2E(runDirectory) {
  const dataDirectory = path.join(runDirectory, "data");
  const testRoot = realpathSync(path.join(process.cwd(), ".e2e"));
  if (
    process.env.NEXODESK_E2E !== "1" ||
    process.env.NEXODESK_DATA_DIR !== dataDirectory ||
    path.dirname(realpathSync(runDirectory)) !== testRoot ||
    !/^run-[a-f0-9-]{36}$/.test(path.basename(runDirectory)) ||
    existsSync(path.join(dataDirectory, "db.sqlite"))
  ) {
    throw new Error("The E2E seed requires a new isolated .e2e/run-UUID directory.");
  }

  register("./ts-resolve-hook.mjs", import.meta.url);
  const { getDb } = await import("../lib/db.ts");
  const db = getDb();
  const now = new Date().toISOString();
  try {
    db.exec("BEGIN");
    // The schema creates one empty company and the standard local admin.
    db.prepare("UPDATE companies SET id = ?, name = ?, form_code = ?").run(
      "e2e-company", "Empresa de Teste", "E2E-OS"
    );
    const unit = db.prepare("INSERT INTO units (id, name, company_id, created_at) VALUES (?, ?, ?, ?)");
    unit.run("e2e-unit", "Unidade de Teste", "e2e-company", now);
    unit.run("e2e-unit-other", "Outra Unidade de Teste", "e2e-company", now);
    db.prepare("INSERT INTO areas (id, name, created_at) VALUES (?, ?, ?)").run(
      "e2e-area", "Tecnologia", now
    );
    db.prepare("INSERT INTO items (id, name, default_price, created_at) VALUES (?, ?, ?, ?)").run(
      "e2e-item", "Adaptador USB-C", 120, now
    );
    db.prepare("INSERT INTO service_types (id, name, default_price, created_at) VALUES (?, ?, ?, ?)").run(
      "e2e-service", "Suporte técnico", 90, now
    );
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  } finally {
    db.close();
    globalThis.__inciDb = undefined;
  }
}
