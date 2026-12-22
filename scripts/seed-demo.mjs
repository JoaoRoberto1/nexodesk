// Local, fictional portfolio data. Existing records are never replaced or deleted.
import { existsSync, mkdirSync, copyFileSync, readFileSync, realpathSync } from "node:fs";
import { constants } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { register } from "node:module";
import { randomBytes, randomUUID } from "node:crypto";
import { DatabaseSync, backup } from "node:sqlite";
import nextEnv from "@next/env";
import { demoFixtures as fixtures } from "./demo-fixtures.mjs";

const ROOT = realpathSync(fileURLToPath(new URL("..", import.meta.url)));
const BATCH = "nexodesk-portfolio-v1";
const TOTAL = 72;
const HOUR = 3_600_000;
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");

async function main() {
  if (args.some((arg) => arg !== "--dry-run")) {
    throw new Error("Uso: npm run demo:seed [-- --dry-run]");
  }
  if (realpathSync(process.cwd()) !== ROOT) {
    throw new Error("Execute este comando na raiz do NexoDesk.");
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("A demonstração só pode ser criada no ambiente local.");
  }
  nextEnv.loadEnvConfig(ROOT, true, { info() {}, error: console.error });
  if (process.env.NODE_ENV === "production") {
    throw new Error("NODE_ENV=production não é permitido para dados de demonstração.");
  }

  const dataDir = path.join(ROOT, "data");
  const databasePath = path.join(dataDir, "db.sqlite");
  if (existsSync(dataDir) && realpathSync(dataDir) !== dataDir) {
    throw new Error("O diretório data precisa estar dentro deste projeto, sem redirecionamentos.");
  }
  let source;
  let backupPath;
  try {
    if (existsSync(databasePath)) {
      source = new DatabaseSync(databasePath, { readOnly: true });
      const hasManifest = source.prepare("SELECT 1 FROM sqlite_master WHERE name = 'demo_batches'").get();
      const batch = hasManifest
        ? source.prepare("SELECT metadata FROM demo_batches WHERE id = ?").get(BATCH)
        : undefined;
      if (batch) {
        console.log("Demonstração já criada. Nenhum registro foi alterado ou duplicado.");
        console.log(JSON.stringify({ ...JSON.parse(batch.metadata), ticketIds: undefined }, null, 2));
        return;
      }
    }
    if (dryRun) {
      console.log(JSON.stringify({
        mode: "simulação, sem alterações",
        database: databasePath,
        existingTickets: source?.prepare("SELECT COUNT(*) AS n FROM tickets").get().n ?? 0,
        planned: { tickets: TOTAL, open: 8, inProgress: 16, closed: 48,
          units: fixtures.units.length, technicians: fixtures.technicians.length,
          complaints: fixtures.complaints.length },
      }, null, 2));
      return;
    }
    if (source) {
      const backupDir = path.join(dataDir, "backups");
      mkdirSync(backupDir, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      backupPath = path.join(backupDir, `before-demo-${stamp}-${randomUUID()}.sqlite`);
      await backup(source, backupPath);
      console.log("Backup SQLite criado:", path.relative(ROOT, backupPath));
    }
  } finally {
    source?.close();
  }

  // Register the repository's resolver before importing TypeScript modules.
  // Environment loading above ensures the same requester-code configuration as Next.js.
  register("./ts-resolve-hook.mjs", import.meta.url);
  const [{ getDb }, { hashMatricula }, { hashPassword }, { SLA_HOURS }] = await Promise.all([
    import("../lib/db.ts"),
    import("../lib/matricula.ts"),
    import("../lib/password.ts"),
    import("../lib/sla.ts"),
  ]);
  const db = getDb();
  db.exec("PRAGMA busy_timeout = 5000");
  const now = Date.now();
  const iso = (time) => new Date(time).toISOString();
  const catalogDate = iso(now - 90 * 24 * HOUR);
  const digits = db.prepare("SELECT matricula_digits FROM settings WHERE id = 'main'").get()?.matricula_digits ?? 4;
  if (!Number.isInteger(digits) || digits < 1 || digits > 11) {
    throw new Error("A quantidade de dígitos da matrícula precisa estar entre 1 e 11.");
  }
  const requesterCode = (index) => String(8000 + index).padStart(digits, "0").slice(-digits);
  const ticketId = (index) => `TCK-D3E${(index + 1).toString(16).toUpperCase().padStart(5, "0")}`;
  const owned = [];

  // Tiny, explicitly illustrative attachments, reusable without downloading anything.
  const uploadsDir = path.join(dataDir, "uploads");
  mkdirSync(uploadsDir, { recursive: true });
  const attachmentPaths = {};
  for (const [index, type] of ["it", "maintenance"].entries()) {
    const filename = `d3e00000-0000-4000-8000-00000000000${index + 1}.png`;
    const from = fileURLToPath(new URL(`./demo-assets/${type}.png`, import.meta.url));
    const to = path.join(uploadsDir, filename);
    if (existsSync(to)) {
      if (!readFileSync(to).equals(readFileSync(from))) {
        throw new Error(`Anexo de demonstração em conflito: ${filename}`);
      }
    } else {
      copyFileSync(from, to, constants.COPYFILE_EXCL);
    }
    attachmentPaths[type] = `/uploads/${filename}`;
  }

  // Table and column names below are internal constants, never CLI/user input.
  function insert(table, row) {
    const columns = Object.keys(row);
    db.prepare(`INSERT INTO ${table} (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`)
      .run(...Object.values(row));
    return row;
  }
  function catalog(table, row) {
    const existing = db.prepare(`SELECT * FROM ${table} WHERE name = ?`).get(row.name);
    return existing ?? insert(table, row);
  }

  db.exec("BEGIN IMMEDIATE");
  try {
    db.exec("CREATE TABLE IF NOT EXISTS demo_batches (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, metadata TEXT NOT NULL)");
    if (db.prepare("SELECT 1 FROM demo_batches WHERE id = ?").get(BATCH)) {
      throw new Error("A demonstração já foi criada por outra execução.");
    }
    const company = insert("companies", {
      id: "demo-company-aurora", name: "Aurora Workspace · Demonstração",
      form_code: "ND-DEMO", created_at: catalogDate,
    });
    const units = fixtures.units.map((name, i) => catalog("units", {
      id: `demo-unit-${i + 1}`, name, cnpj: "", company_id: company.id, created_at: catalogDate,
    }));
    const areas = fixtures.areas.map((name, i) => catalog("areas", {
      id: `demo-area-${i + 1}`, name, created_at: catalogDate,
    }));
    const technicians = fixtures.technicians.map((tech) => ({
      ...insert("admins", {
        id: `demo-tech-${tech.key}`, name: tech.name, username: tech.username,
        // These accounts only give the demo records assignees. No shared login is exposed.
        password_hash: hashPassword(randomBytes(32).toString("hex")), role: "admin",
        permissions: JSON.stringify(tech.permissions), created_at: catalogDate,
      }),
      permissions: tech.permissions,
    }));
    const items = new Map(fixtures.items.map((item) => [item.key, catalog("items", {
      id: `demo-item-${item.key}`, name: item.name, default_price: item.price, created_at: catalogDate,
    })]));
    const services = new Map(fixtures.services.map((service) => [service.key, catalog("service_types", {
      id: `demo-service-${service.key}`, name: service.name, default_price: service.price, created_at: catalogDate,
    })]));

    for (let i = 0; i < TOTAL; i++) {
      const templateIndex = i % fixtures.ticketTemplates.length;
      const template = fixtures.ticketTemplates[templateIndex];
      const id = ticketId(i);
      const status = i < 8 ? "open" : i < 24 ? "in_progress" : "closed";
      const limit = SLA_HOURS[template.criticality];
      const closedHours = limit * (i % 12 === 0 ? 1.1 : 0.12 + (i % 7) * 0.055);
      const ageHours = status === "closed"
        ? Math.max(240 + (i - 24) * 32 + (i % 5) * 3, closedHours + 30)
        : i < 3 ? 0.5 + i
        : i >= 3 && i <= 5 ? limit * (1.08 + i * 0.01)
        : i >= 8 && i <= 10 ? limit * 0.82
        : limit * (0.18 + ((i * 7) % 30) / 100);
      const createdAt = now - ageHours * HOUR;
      const duration = (status === "closed" ? closedHours : ageHours * 0.65) * HOUR;
      const eligible = technicians.filter((tech) => tech.permissions.includes(template.type));
      const tech = eligible[i % eligible.length];
      if (!tech || !areas[template.areaIndex] || !services.has(template.serviceKey)) {
        throw new Error(`Referências inválidas no cenário ${template.key}`);
      }
      const events = [{ action: "open", sender: "user", sender_name: null, content: template.message, at: createdAt }];
      if (status !== "open") {
        events.push(
          { action: "assume", sender: "admin", sender_name: tech.name, content: "Chamado assumido para análise e atendimento.", at: createdAt + duration * 0.12 },
          { action: "message", sender: "admin", sender_name: tech.name, content: template.reply, at: createdAt + duration * 0.3 },
          { action: "message", sender: "user", sender_name: null, content: "Obrigada pelo retorno. O equipamento está disponível para os testes combinados.", at: createdAt + duration * (status === "closed" ? 0.5 : 1) },
        );
        if (status === "closed") {
          events.push({ action: "close", sender: "admin", sender_name: tech.name, content: template.resolution, at: createdAt + duration });
        }
      }
      const updatedAt = events.at(-1).at;
      if (!Number.isFinite(createdAt) || events.some((event, j) => event.at > now || event.at < (events[j - 1]?.at ?? createdAt))) {
        throw new Error(`Cronologia inválida no cenário ${template.key}`);
      }
      insert("tickets", {
        id, type: template.type, cpf: "", matricula_hash: hashMatricula(requesterCode(templateIndex)),
        subject: template.subject, unit_id: units[(i * 3 + Math.floor(i / 7)) % units.length].id,
        area_id: areas[template.areaIndex].id, status, assigned_to: status === "open" ? null : tech.id,
        requester_name: template.requesterName, requester_phone: "", role: template.role,
        equipment: template.equipment, equipment_brand: template.equipmentBrand,
        equipment_model: template.equipmentModel, criticality: template.criticality,
        notes: "Cenário fictício para demonstração do NexoDesk. Pessoas, solicitações e indicadores são exemplos.",
        client_timezone: "America/Sao_Paulo", created_at: iso(createdAt), updated_at: iso(updatedAt),
      });
      events.forEach(({ at, ...event }, j) => {
        insert("ticket_messages", { id: `${id}-msg-${j}`, ticket_id: id, ...event, created_at: iso(at) });
      });
      insert("ticket_message_attachments", {
        id: `${id}-image`, message_id: `${id}-msg-0`, path: attachmentPaths[template.type],
        kind: "image", created_at: iso(createdAt),
      });
      if (status !== "open") {
        const service = services.get(template.serviceKey);
        insert("ticket_services", {
          id: `${id}-service`, ticket_id: id, service_type_id: service.id,
          quantity: 1 + (i % 2), unit_price: service.default_price, discount: 0,
          created_at: iso(createdAt + duration * 0.3),
        });
        if (template.itemKey) {
          const item = items.get(template.itemKey);
          if (!item) throw new Error(`Item inválido no cenário ${template.key}`);
          insert("ticket_items", {
            id: `${id}-item`, ticket_id: id, item_id: item.id, quantity: 1,
            unit_price: item.default_price, discount: 0, created_at: iso(createdAt + duration * 0.3),
          });
        }
      }
      owned.push(id);
    }

    fixtures.complaints.forEach((complaint, i) => {
      const id = `demo-complaint-${i + 1}`;
      const createdAt = now - (2 + i * 4) * 24 * HOUR;
      const closed = i % 2 === 1;
      insert("complaints", {
        id, code: `DEMO-${String(i + 1).padStart(4, "0")}`, subject: complaint.subject,
        content: complaint.content, unit_id: units[i % units.length].id,
        status: closed ? "closed" : "open", created_at: iso(createdAt), updated_at: iso(createdAt + 24 * HOUR),
      });
      insert("complaint_responses", {
        id: `${id}-open`, complaint_id: id, content: complaint.content,
        sender: "user", sender_name: null, action: "open", created_at: iso(createdAt),
      });
      insert("complaint_responses", {
        id: `${id}-reply`, complaint_id: id, content: complaint.reply,
        sender: "admin", sender_name: "Equipe de demonstração", action: closed ? "close" : "message",
        created_at: iso(createdAt + 24 * HOUR),
      });
    });

    if (db.prepare("PRAGMA foreign_key_check").all().length) {
      throw new Error("Falha na integridade das relações do banco.");
    }
    const metadata = {
      description: "Dados integralmente fictícios para demonstração e capturas do portfólio.",
      tickets: { total: TOTAL, open: 8, inProgress: 16, closed: 48 },
      units: units.length, technicians: technicians.length, complaints: fixtures.complaints.length,
      sampleRegistration: requesterCode(0), sampleComplaintCode: "DEMO-0001",
      detailUrl: `/pt/admin/tickets/${ticketId(8)}`,
      ticketIds: owned, createdAt: iso(now), backup: backupPath ? path.relative(ROOT, backupPath) : null,
    };
    insert("demo_batches", { id: BATCH, created_at: iso(now), metadata: JSON.stringify(metadata) });
    db.exec("COMMIT");
    console.log(JSON.stringify({ ...metadata, ticketIds: undefined }, null, 2));
    console.log("Atualize o painel em http://127.0.0.1:3001/pt/admin. O login existente foi preservado.");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  } finally {
    db.close();
  }
}

main().catch((error) => {
  console.error("Não foi possível preparar a demonstração:", error.message);
  process.exitCode = 1;
});
