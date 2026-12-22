import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { createTicket, loginAdmin, openAdminTicket, sign } from "./helpers";
import { readPdf } from "./pdf";

test("report builder includes only tickets from the selected unit", async ({ page }) => {
  const primary = await createTicket(page, {
    code: "7401",
    subject: "PDF unit primary",
    unitId: "e2e-unit",
  });
  const secondary = await createTicket(page, {
    code: "7402",
    subject: "PDF unit secondary",
    unitId: "e2e-unit-other",
  });

  await loginAdmin(page);
  await page.goto("/pt/admin/reports");
  const report = page.locator('form[action="/api/reports"]').filter({
    has: page.locator('input[name="module"][value="tickets"]'),
  });
  await expect(report).toBeVisible();

  for (const scenario of [
    { unit: "e2e-unit", included: primary, excluded: secondary, subject: "PDF unit primary" },
    { unit: "e2e-unit-other", included: secondary, excluded: primary, subject: "PDF unit secondary" },
  ]) {
    await report.locator('select[name="unitId"]').selectOption(scenario.unit);
    const downloading = page.waitForEvent("download");
    await report.getByRole("button", { name: "Gerar PDF", exact: true }).click();
    const download = await downloading;
    expect(await download.failure()).toBeNull();
    expect(download.suggestedFilename()).toMatch(/^chamados-\d{4}-\d{2}-\d{2}\.pdf$/);
    const path = await download.path();
    expect(path).not.toBeNull();
    const { text } = await readPdf(await readFile(path!));
    expect(text).toContain(scenario.included.id);
    expect(text).toContain(scenario.subject);
    expect(text).not.toContain(scenario.excluded.id);
  }

  // The ticket-list export still sends the older `unit` query parameter.
  const response = await page.request.get("/api/reports", {
    params: { module: "tickets", unit: "e2e-unit-other", view: "table", lang: "pt" },
  });
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("application/pdf");
  const { text: tableText } = await readPdf(await response.body());
  expect(tableText).toContain(secondary.id);
  expect(tableText).not.toContain(primary.id);
});

test("report builder includes closed tickets when all statuses are selected", async ({ page }) => {
  const ticket = await createTicket(page, {
    code: "7403",
    subject: "PDF closed ticket",
  });
  await loginAdmin(page);
  const panel = await openAdminTicket(page, ticket.id);
  await panel.getByRole("button", { name: "Assumir", exact: true }).click();
  const closing = panel.locator("form").filter({
    has: page.locator('input[name="transition"][value="close"]'),
  });
  await closing.locator('textarea[name="content"]').fill("Atendimento concluído para teste do relatório.");
  await sign(closing.locator("canvas").first());
  await closing.getByRole("button", { name: "Fechar chamado", exact: true }).click();
  await expect(panel.getByRole("button", { name: "Reabrir chamado", exact: true })).toBeVisible();

  await page.goto("/pt/admin/reports");
  const report = page.locator('form[action="/api/reports"]').filter({
    has: page.locator('input[name="module"][value="tickets"]'),
  });
  await expect(report.locator('select[name="status"]')).toHaveValue("");

  for (const status of ["", "closed", "open"]) {
    await report.locator('select[name="status"]').selectOption(status);
    const downloading = page.waitForEvent("download");
    await report.getByRole("button", { name: "Gerar PDF", exact: true }).click();
    const download = await downloading;
    expect(await download.failure()).toBeNull();
    const path = await download.path();
    expect(path).not.toBeNull();
    const { text } = await readPdf(await readFile(path!));
    if (status === "open") {
      expect(text).not.toContain(ticket.id);
    } else {
      expect(text).toContain(ticket.id);
      expect(text).toContain("PDF closed ticket");
    }
  }
});
