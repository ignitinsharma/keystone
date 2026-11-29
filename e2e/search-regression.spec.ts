import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page).toHaveURL(/\/app$/, { timeout: 30_000 });
});

test("property search keeps the default status and finds Pune", async ({ page }) => {
  await page.goto("/app/properties?status=available");
  await expect(page.getByLabel("Status")).toHaveValue("available");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/app\/properties$/);
  await page.getByRole("searchbox", { name: /title or city|search/i }).fill("pune");
  await page.getByRole("searchbox", { name: /title or city|search/i }).press("Enter");
  await expect(page).toHaveURL(/q=pune/);
  expect(new URL(page.url()).searchParams.get("status")).toBeNull();
  await expect(page.getByRole("row").filter({ hasText: /pune/i }).first()).toBeVisible();
});

test("inquiry search finds an existing sender by name", async ({ page }) => {
  await page.goto("/app/inquiries");
  const sender = (await page.getByRole("row").nth(1).getByRole("cell").first().innerText()).split("\n")[0];
  expect(sender).toBeTruthy();
  const search = page.getByRole("searchbox", { name: /name or email|search/i });
  await search.fill(`  ${sender.toUpperCase().split(/\s+/).join("   ")}  `);
  await search.press("Enter");
  await expect(page.getByRole("row").filter({ hasText: sender }).first()).toBeVisible();
  await expect(page.getByRole("row")).toHaveCount(2);
});
