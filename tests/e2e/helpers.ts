import path from "node:path";
import { expect, type Locator, type Page } from "@playwright/test";

export type Lang = "pt" | "en";
export interface TicketOptions {
  code: string;
  subject: string;
  type?: "it" | "maintenance";
  lang?: Lang;
  unitId?: string;
}

export async function fillTicketForm(page: Page, options: TicketOptions) {
  await page.goto(`/${options.lang ?? "pt"}/new/ticket`);
  await page.locator(`input[name="type"][value="${options.type ?? "it"}"]`).check();
  await page.locator("#matricula").fill(options.code);
  await page.locator("#subject").fill(options.subject);
  await page.locator("#requesterName").fill("Pessoa de Teste");
  await page.locator("#equipment").fill("Notebook de teste");
  await page.locator("#unit").selectOption(options.unitId ?? "e2e-unit");
  await page.locator("#area").selectOption("e2e-area");
  await page.locator("#message").fill(`Solicitação de teste: ${options.subject}`);
  return page.locator("form").filter({ has: page.locator("#subject") });
}

export async function attachPhoto(page: Page) {
  await page.locator('input[type="file"][name="images"]').setInputFiles(
    path.resolve("scripts/demo-assets/it.png"),
  );
}

export async function createTicket(page: Page, options: TicketOptions) {
  const form = await fillTicketForm(page, options);
  await attachPhoto(page);
  await form.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/track\/ticket\/TCK-[^?]+\?matricula=/, { timeout: 60_000 });
  await expect(page.getByRole("heading", { name: options.subject, exact: true })).toBeVisible();
  const url = page.url();
  const id = new URL(url).pathname.split("/").pop()!;
  return { id, url };
}

export async function loginAdmin(page: Page, lang: Lang = "pt") {
  await page.goto(`/${lang}/admin/login`);
  await page.locator("#username").fill("admin");
  await page.locator("#password").fill("admin123");
  await page.locator("form").filter({ has: page.locator("#username") })
    .locator('button[type="submit"]').click();
  await expect(page).toHaveURL(new RegExp(`/${lang}/admin(?:\\?.*)?$`));
}

export async function openAdminTicket(page: Page, id: string, lang: Lang = "pt"): Promise<Locator> {
  await page.goto(`/${lang}/admin/tickets/${id}`);
  const panel = page.getByRole("dialog", { name: id, exact: true });
  await expect(panel).toBeVisible();
  return panel;
}

export async function sign(canvas: Locator) {
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  const page = canvas.page();
  await page.mouse.move(box!.x + box!.width * 0.2, box!.y + box!.height * 0.6);
  await page.mouse.down();
  for (const [x, y] of [[0.3, 0.3], [0.4, 0.7], [0.5, 0.35], [0.6, 0.6], [0.8, 0.45]]) {
    await page.mouse.move(box!.x + box!.width * x, box!.y + box!.height * y, { steps: 5 });
  }
  await page.mouse.up();
}
