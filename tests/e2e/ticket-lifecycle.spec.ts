import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import pt from "../../dictionaries/pt.json";
import en from "../../dictionaries/en.json";
import { attachPhoto, createTicket, fillTicketForm, loginAdmin, openAdminTicket, sign } from "./helpers";
import { readPdf } from "./pdf";

for (const scenario of [
  { lang: "pt" as const, code: "7001", type: "it" as const, mobile: false, dict: pt },
  { lang: "en" as const, code: "7002", type: "maintenance" as const, mobile: true, dict: en },
]) {
  test(`ticket lifecycle with attachment, replies, costs, signature and PDF (${scenario.lang}, ${scenario.type})`, async ({ page, browser }, testInfo) => {
    test.setTimeout(180_000);
    const { dict, lang } = scenario;
    if (scenario.mobile) await page.setViewportSize({ width: 390, height: 844 });
    const subject = `Atendimento completo ${lang}`;
    const ticket = await test.step("Requester opens a ticket with a photo", async () => {
      const created = await createTicket(page, { ...scenario, subject });
      await expect(page.getByText(dict.common.open, { exact: true })).toBeVisible();
      const photo = page.getByRole("img", { name: dict.ticket.fields.photo, exact: true });
      await expect(photo).toHaveCount(1);
      await expect.poll(() => photo.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      return created;
    });

    const adminContext = await browser.newContext({ baseURL: testInfo.project.use.baseURL, viewport: { width: 1440, height: 1000 } });
    const admin = await adminContext.newPage();
    try {
      await loginAdmin(admin, lang);
      const panel = await openAdminTicket(admin, ticket.id, lang);
      await test.step("Technician assumes and both parties exchange persistent replies", async () => {
        await panel.getByRole("button", { name: dict.admin.assume, exact: true }).click();
        await expect(panel.getByText(dict.common.inProgress, { exact: true })).toBeVisible();
        await panel.locator(`#reply-${ticket.id}`).fill("Diagnóstico realizado pelo técnico.");
        await panel.locator("form").filter({ has: admin.locator(`#reply-${ticket.id}`) }).locator('button[type="submit"]').click();
        await expect(panel.getByText("Diagnóstico realizado pelo técnico.", { exact: true })).toBeVisible();
        await page.reload();
        await expect(page.getByText("Diagnóstico realizado pelo técnico.", { exact: true })).toBeVisible();
        await page.locator(`#reply-${ticket.id}`).fill("Confirmo o horário do atendimento.");
        await page.locator("form").filter({ has: page.locator(`#reply-${ticket.id}`) }).locator('button[type="submit"]').click();
        await expect(page.getByText("Confirmo o horário do atendimento.", { exact: true })).toBeVisible({ timeout: 60_000 });
        await admin.reload();
        await expect(panel.getByText("Confirmo o horário do atendimento.", { exact: true })).toBeVisible();
      });

      await test.step("Technician records a part and a service", async () => {
        await panel.getByRole("button", { name: dict.ticket.addItemToggle.open, exact: true }).click();
        const itemForm = panel.locator("form").filter({ has: admin.locator('select[name="itemId"]') });
        await itemForm.locator('select[name="itemId"]').selectOption("e2e-item");
        await itemForm.locator('input[name="unitPrice"]').fill("120");
        await itemForm.getByRole("button", { name: dict.ticket.items.addButton, exact: true }).click();
        await expect(panel.locator("p").filter({ hasText: /^Adaptador USB-C$/ })).toBeVisible();
        await panel.getByRole("button", { name: dict.ticket.services.add, exact: true }).click();
        const serviceForm = panel.locator("form").filter({ has: admin.locator('select[name="serviceTypeId"]') });
        await serviceForm.locator('select[name="serviceTypeId"]').selectOption("e2e-service");
        await serviceForm.locator('input[name="unitPrice"]').fill("90");
        await serviceForm.getByRole("button", { name: dict.ticket.services.addButton, exact: true }).click();
        await expect(panel.locator("p").filter({ hasText: /^Suporte técnico$/ })).toBeVisible();
      });

      await test.step("Closing requires a signature and persists the resolution", async () => {
        const closing = panel.locator("form").filter({ has: admin.locator('input[name="transition"][value="close"]') });
        await closing.locator("textarea").fill("Equipamento reparado e validado.");
        await closing.getByRole("button", { name: dict.ticket.closeTicket, exact: true }).click();
        await expect(closing.getByRole("alert")).toHaveText(dict.ticket.signatureRequired);
        await expect(panel.getByText(dict.common.inProgress, { exact: true })).toBeVisible();
        await sign(closing.locator("canvas").first());
        await expect(closing.locator('input[name="signature"]')).toHaveValue(/^data:image\/png/);
        await closing.getByRole("button", { name: dict.ticket.closeTicket, exact: true }).click();
        await expect(panel.getByText(dict.common.closed, { exact: true })).toBeVisible();
        await page.reload();
        await expect(page.getByText(dict.common.closed, { exact: true })).toBeVisible();
        await expect(page.getByText("Equipamento reparado e validado.", { exact: true })).toBeVisible();
      });

      await test.step("Downloaded service order contains costs and the complete report includes photos and signature", async () => {
        const downloading = admin.waitForEvent("download");
        await panel.getByRole("button", { name: dict.report.os.number, exact: true }).click();
        const download = await downloading;
        expect(await download.failure()).toBeNull();
        const saved = testInfo.outputPath(`${ticket.id}-os.pdf`);
        await download.saveAs(saved);
        const os = await readPdf(await readFile(saved));
        for (const text of [ticket.id, subject, "Adaptador USB-C", "Suporte técnico", "210,00"]) expect(os.text).toContain(text);
        expect(os.imageCount).toBeGreaterThan(0);
        const response = await admin.request.get("/api/reports", { params: {
          module: "tickets", ids: ticket.id, lang, sections: "details,history,photos,signatures",
        } });
        expect(response.status()).toBe(200);
        const full = await readPdf(await response.body());
        expect(full.text).toContain("Equipamento reparado e validado.");
        expect(full.imageCount).toBeGreaterThanOrEqual(2);
      });

      await test.step("A message preserves closed status; explicit reopening records the correct event", async () => {
        await page.locator(`#reply-${ticket.id}`).fill("Obrigado pelo atendimento.");
        await page.locator("form").filter({ has: page.locator(`#reply-${ticket.id}`) }).locator('button[type="submit"]').click();
        await expect(page.getByText("Obrigado pelo atendimento.", { exact: true })).toBeVisible({ timeout: 60_000 });
        await expect(page.getByText(dict.common.closed, { exact: true })).toBeVisible();
        const reopening = page.locator("form").filter({ has: page.locator('input[name="transition"][value="open"]') });
        await reopening.locator("textarea").fill("O problema voltou após o encerramento.");
        await reopening.getByRole("button", { name: dict.ticket.reopenTicket, exact: true }).click();
        await expect(page.getByText(dict.common.inProgress, { exact: true })).toBeVisible({ timeout: 60_000 });
        await expect(page.getByText(dict.ticket.messages.reopened, { exact: true })).toBeVisible();
        await expect(page.getByText(dict.ticket.messages.created, { exact: true })).toHaveCount(1);
        await admin.reload();
        await expect(panel.getByText(dict.ticket.messages.reopened, { exact: true })).toBeVisible();
        const history = await admin.request.get("/api/reports", { params: {
          module: "tickets", ids: ticket.id, lang, sections: "history",
        } });
        expect(history.status()).toBe(200);
        const pdf = await readPdf(await history.body());
        expect(pdf.text).toContain(dict.ticket.messages.reopened);
      });
    } finally {
      await adminContext.close();
    }
  });
}

test("required attachment and requester identification protect the normal flow", async ({ page }) => {
  const subject = "Validação de dados obrigatórios";
  const form = await fillTicketForm(page, { code: "7101", subject });
  await form.locator('button[type="submit"]').click();
  await expect(form.getByRole("alert")).toHaveText(pt.ticket.attachmentsRequired);
  await expect(page).toHaveURL(/\/pt\/new\/ticket$/);
  await attachPhoto(page);
  await form.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/track\/ticket\/TCK-/, { timeout: 60_000 });
  const ticketUrl = new URL(page.url());
  const id = ticketUrl.pathname.split("/").pop()!;
  ticketUrl.searchParams.set("matricula", "9999");
  await page.goto(ticketUrl.toString());
  await expect(page.getByRole("heading", { name: subject })).toHaveCount(0);
  await expect(page.locator(`#reply-${id}`)).toHaveCount(0);
  const report = await page.request.get(`/api/reports?module=tickets&ids=${id}`);
  expect(report.status()).toBe(401);
  expect(report.headers()["content-type"]).not.toBe("application/pdf");
});
