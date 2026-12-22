import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { createTicket, loginAdmin, openAdminTicket } from "./helpers";

for (const scenario of [
  {
    lang: "pt" as const,
    code: "7301",
    button: "Gerar PDF",
    error: "Ocorreu um erro. Tente novamente.",
    listButtons: ["Gerar tabela (PDF)", "Gerar O.S. (PDF)"],
  },
  {
    lang: "en" as const,
    code: "7302",
    button: "Generate PDF",
    error: "An error occurred. Please try again.",
    listButtons: ["Generate table (PDF)", "Generate S.O. (PDF)"],
  },
]) {
  test(`PDF failure is visible and can be retried (${scenario.lang})`, async ({ page }) => {
    const ticket = await createTicket(page, {
      code: scenario.code,
      subject: `PDF retry ${scenario.lang}`,
      lang: scenario.lang,
    });
    await loginAdmin(page, scenario.lang);
    await openAdminTicket(page, ticket.id, scenario.lang);

    // Simulate the PDF service failing, while keeping the real UI and retry.
    await page.route("**/api/reports?**", async (route) => {
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ error: "unavailable" }),
      });
    });

    const button = page.getByRole("button", { name: scenario.button, exact: true });
    const errorAlert = page.getByRole("alert").filter({ hasText: scenario.error });
    await button.click();
    await expect(errorAlert).toHaveText(scenario.error);
    await expect(button).toBeEnabled();

    await page.unroute("**/api/reports?**");
    const downloading = page.waitForEvent("download");
    await button.click();
    const download = await downloading;
    expect(await download.failure()).toBeNull();
    expect(download.suggestedFilename()).toBe(`${ticket.id}.pdf`);
    const downloadPath = await download.path();
    expect(downloadPath).not.toBeNull();
    const pdf = await readFile(downloadPath!);
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(1_000);
    await expect(errorAlert).toHaveCount(0);
    await expect(button).toBeEnabled();

    await page.goto(`/${scenario.lang}/admin/tickets`);
    for (const title of scenario.listButtons) {
      await page.route("**/api/reports?**", async (route) => {
        await route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ error: "unavailable" }),
        });
      });
      const listButton = page.getByRole("banner").getByTitle(title, { exact: true });
      await listButton.click();
      await expect(errorAlert).toHaveText(scenario.error);
      await expect(listButton).toBeEnabled();

      await page.unroute("**/api/reports?**");
      const listDownloading = page.waitForEvent("download");
      await listButton.click();
      const listDownload = await listDownloading;
      expect(await listDownload.failure()).toBeNull();
      const listPath = await listDownload.path();
      expect(listPath).not.toBeNull();
      const listPdf = await readFile(listPath!);
      expect(listPdf.subarray(0, 5).toString()).toBe("%PDF-");
      expect(listPdf.length).toBeGreaterThan(1_000);
      await expect(errorAlert).toHaveCount(0);
      await expect(listButton).toBeEnabled();
    }
  });
}
