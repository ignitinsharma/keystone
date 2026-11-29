import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { qaCleanup, qaDatabase } from "../scripts/qa-database";

const prefix = `QA ${randomUUID().slice(0, 8)} `;
const login = async (page: Page) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page).toHaveURL(/\/app$/);
};

async function search(page: Page, value: string) {
  await page.getByRole("searchbox").fill(value);
  await expect(page).toHaveURL(new RegExp(`[?&]q=${encodeURIComponent(value).replace(/%20/g, "\\+")}(?:&|$)`));
}

test("property status defaults, shared chevron, sticky row backgrounds and action alignment", async ({ page }) => {
  await login(page);
  await page.goto("/app/properties?status=invalid");
  const select = page.getByLabel("Status");
  await expect(select).toHaveValue("");
  await expect(select.locator("option:checked")).toHaveText("All statuses");
  await select.selectOption("draft");
  await expect(page).toHaveURL(/status=draft/);
  await expect(select).toHaveValue("draft");
  await page.getByRole("searchbox").fill("discard this draft");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/app\/properties$/);
  await expect(select).toHaveValue("");
  const measured = await select.evaluate((node) => {
    const chevron = node.parentElement!.querySelector("svg")!;
    const { right } = node.parentElement!.getBoundingClientRect();
    return {
      padding: getComputedStyle(node).paddingRight, overflow: getComputedStyle(node).textOverflow,
      gap: right - chevron.getBoundingClientRect().right, width: chevron.getBoundingClientRect().width,
      pointerEvents: getComputedStyle(chevron).pointerEvents,
    };
  });
  expect(measured).toEqual({ padding: "40px", overflow: "ellipsis", gap: 12, width: 16, pointerEvents: "none" });

  const table = page.getByRole("table", { name: "Properties" });
  const row = table.locator("tbody tr").first();
  await row.getByRole("cell").first().hover();
  expect(await row.evaluate((node) => getComputedStyle(node).backgroundColor === getComputedStyle(node.firstElementChild!).backgroundColor)).toBe(true);
  expect(await table.locator("thead tr").evaluate((node) => getComputedStyle(node).backgroundColor === getComputedStyle(node.firstElementChild!).backgroundColor)).toBe(true);
  const actions = table.getByRole("button", { name: "More", exact: true });
  await expect.poll(() => actions.count()).toBeGreaterThan(1);
  await expect(page.getByRole("searchbox")).toHaveValue("");
  const client = await page.context().newCDPSession(page);
  await client.send("DOM.enable");
  await client.send("CSS.enable");
  const { root } = await client.send("DOM.getDocument");
  const { nodeId } = await client.send("DOM.querySelector", { nodeId: root.nodeId, selector: 'input[type="search"]' });
  await client.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["autofill"] });
  const shadow = await page.getByRole("searchbox").evaluate((node) => getComputedStyle(node).boxShadow);
  expect(shadow).toContain("1000px");
  await client.detach();
  const positions = await actions.evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().x));
  expect(new Set(positions).size).toBe(1);
});

test("shared public, tenants, lease, rent and maintenance filters", async ({ page }) => {
  await page.goto("/properties?city=Pune&type=invalid&beds=500&sort=invalid");
  await expect(page.getByLabel("Type", { exact: true }).filter({ visible: true })).toHaveValue("");
  await expect(page.getByLabel("Bedrooms").filter({ visible: true })).toHaveValue("");
  await expect(page.getByLabel("Sort").filter({ visible: true })).toHaveValue("");
  await page.getByRole("searchbox").filter({ visible: true }).fill("Pune");
  await expect(page).toHaveURL(/city=Pune.*q=Pune/);
  await expect(page.getByRole("status").filter({ hasText: /properties? found in Pune/ })).toBeVisible();
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page).toHaveURL(/\/properties$/);
  await login(page);
  for (const path of [
    "/app/tenants", "/app/tenants?tab=leases&status=active",
    "/app/rent?month=2026-06&status=paid", "/app/maintenance?priority=high",
  ]) {
    await page.goto(path);
    const initial = new URL(page.url()).searchParams;
    await search(page, "no-record-with-this-name");
    await expect(page.getByRole("button", { name: "Clear filters" })).toBeVisible();
    const applied = new URL(page.url()).searchParams;
    for (const [key, value] of initial) expect(applied.get(key)).toBe(value);
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page.getByRole("searchbox")).toHaveValue("");
    for (const key of ["tab", "month"]) expect(new URL(page.url()).searchParams.get(key)).toBe(initial.get(key));
  }
});

test.describe("hosted writes", () => {
  test.afterEach(async () => {
    await qaCleanup(prefix);
  });

  test("create with only required fields and open the public fallback", async ({ page }) => {
    await login(page);
    await page.goto("/app/properties/new");
    await page.getByRole("button", { name: "Create property" }).click();
    await expect(page.getByLabel("Title")).toHaveAttribute("aria-invalid", "true");
    const title = `${prefix}Required fields`;
    for (const [label, value] of Object.entries({ Title: title, Address: "QA Test address", City: "Bahadurgarh", State: "Haryana" })) {
      await page.getByLabel(label, { exact: true }).fill(value);
    }
    await page.getByLabel("Status").selectOption("available");
    await page.getByRole("button", { name: "Create property" }).click();
    await expect(page).toHaveURL(/\/app\/properties\/[0-9a-f-]{36}$/);
    const db = qaDatabase();
    try {
      const [row] = await db`select lat, lng, description, slug from properties where title = ${title}`;
      expect(row).toMatchObject({ lat: null, lng: null, description: "" });
      await page.goto(`/properties/${row.slug}`);
      await expect(page.getByText("Photos coming soon")).toBeVisible();
      await expect(page.getByText("Price on request").first()).toBeVisible();
      await expect(page.getByRole("link", { name: "View on OpenStreetMap" })).toHaveAttribute("href", /\/search\?query=.*Bahadurgarh/);
    } finally {
      await db.end({ timeout: 1 });
    }
  });

  test("public inquiry reaches the manager inbox with its date omitted", async ({ page }) => {
    await page.goto("/properties");
    const href = await page.locator('main article a[href^="/properties/"]').first().getAttribute("href");
    expect(href).toBeTruthy();
    await page.goto(href!);
    const form = page.getByRole("complementary", { name: "Request a property visit" });
    await form.getByRole("button", { name: "Send request" }).click();
    await expect(form.getByLabel("Name", { exact: true })).toHaveAttribute("aria-invalid", "true");
    const name = `${prefix}Visit request`;
    await form.getByLabel("Name", { exact: true }).fill(name);
    await form.getByLabel("Email").fill(`qa-${randomUUID().slice(0, 8)}@example.com`);
    await form.getByLabel("Phone").fill("9876543210");
    await form.getByLabel("Message").fill("QA Visiting this listing for regression coverage.");
    await form.getByRole("button", { name: "Send request" }).click();
    await expect(form.getByText(/request sent/i)).toBeVisible();
    await login(page);
    await page.goto("/app/inquiries");
    await search(page, name);
    await expect(page.getByRole("row").filter({ hasText: name })).toBeVisible();
    const db = qaDatabase();
    try {
      const result = await db`select preferred_date, status from inquiries where name = ${name}`;
      expect(result).toEqual([{ preferred_date: null, status: "new" }]);
    } finally {
      await db.end({ timeout: 1 });
    }
  });
  test("rent payments and kanban moves persist", async ({ page }) => {
    test.setTimeout(180_000);
    await login(page);
    const title = `${prefix}Workspace`;
    const tenant = `${prefix}Tenant`;
    const unit = `${prefix}Unit`;
    const request = `${prefix}Repair`;
    await page.goto("/app/properties/new");
    for (const [label, value] of Object.entries({ Title: title, Address: "QA Test address", City: "Pune", State: "Maharashtra" })) {
      await page.getByLabel(label, { exact: true }).fill(value);
    }
    await page.getByRole("button", { name: "Create property" }).click();
    await expect(page).toHaveURL(/\/app\/properties\/[0-9a-f-]{36}$/);
    await page.getByRole("button", { name: "Add unit" }).click();
    for (const [label, value] of Object.entries({ Label: unit, Beds: "2", Baths: "1", "Sq ft": "700", "Monthly rent (INR)": "20000" })) {
      await page.getByLabel(label, { exact: true }).fill(value);
    }
    await page.getByRole("button", { name: "Save unit" }).click();
    await expect(page.getByRole("row").filter({ hasText: unit })).toBeVisible();

    await page.goto("/app/tenants");
    await page.getByRole("button", { name: "Add tenant" }).click();
    await page.getByLabel("Name", { exact: true }).fill(tenant);
    await page.getByLabel("Email").fill(`qa-${randomUUID().slice(0, 8)}@example.com`);
    await page.getByLabel("Phone").fill("9876543210");
    await page.getByRole("button", { name: "Save tenant" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await page.getByRole("link", { name: "Leases", exact: true }).click();
    await page.getByRole("button", { name: "New lease" }).click();
    await page.getByLabel("Tenant", { exact: true }).selectOption({ label: tenant });
    await page.getByLabel("Vacant unit").selectOption({ label: unit });
    const now = new Date();
    const month = now.toISOString().slice(0, 7);
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 15)).toISOString().slice(0, 10);
    await page.getByLabel("Start date").fill(`${month}-01`);
    await page.getByLabel("End date").fill(end);
    await page.getByLabel("Deposit").fill("1000");
    await page.getByRole("button", { name: "Create lease" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByRole("row").filter({ hasText: tenant })).toBeVisible();
    await page.goto(`/app/rent?month=${month}`);
    await search(page, tenant);
    const row = page.getByRole("row").filter({ hasText: tenant });
    await row.getByRole("button", { name: "Mark as paid", exact: true }).click();
    await expect(row.getByText("Paid", { exact: true })).toBeVisible();
    const db = qaDatabase();
    try {
      const payment = () => db`select rent_payments.status from rent_payments join leases on leases.id = rent_payments.lease_id
        join tenants on tenants.id = leases.tenant_id where rent_payments.due_date::text like ${month + "%"} and tenants.name = ${tenant}`;
      await expect.poll(payment).toEqual([{ status: "paid" }]);
      await row.getByRole("button", { name: /Payment actions/ }).click();
      await page.getByRole("menuitem", { name: "Mark as unpaid" }).click();
      await expect.poll(async () => (await payment())[0]?.status).not.toBe("paid");

      await page.goto("/app/maintenance");
      await page.getByRole("button", { name: "New request" }).click();
      await expect(page.getByLabel("Unit", { exact: true })).toBeDisabled();
      await page.getByLabel("Property", { exact: true }).selectOption({ label: title });
      await page.getByLabel("Unit", { exact: true }).selectOption({ label: unit });
      await page.getByLabel("Title", { exact: true }).fill(request);
      await page.getByLabel("Description", { exact: true }).fill("QA Repair description");
      await page.getByRole("button", { name: "Create request" }).click();
      const card = page.getByRole("group", { name: request });
      await card.getByRole("button", { name: /Move to another column/ }).click();
      await page.getByRole("menuitem", { name: "In progress" }).click();
      await expect(page.getByRole("region", { name: "In progress" }).getByRole("group", { name: request })).toBeVisible();
      await expect.poll(() => db`select status from maintenance_requests where title = ${request}`).toEqual([{ status: "in_progress" }]);
      await card.getByText(request, { exact: true }).click();
      await expect(page.getByRole("dialog", { name: request })).toBeVisible();
    } finally {
      await db.end({ timeout: 1 });
    }
  });

});

test("desktop and mobile visual evidence", async ({ page }, info) => {
  await login(page);
  const browserIssues: string[] = [];
  page.on("console", (message) => { if (["error", "warning"].includes(message.type())) browserIssues.push(message.type()); });
  page.on("pageerror", () => browserIssues.push("pageerror"));
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/app/properties", "/app/properties/new", "/app/inquiries", "/properties"]) {
      await page.goto(path);
      if (path.endsWith("/new")) {
        await page.getByRole("button", { name: "Create property" }).click();
        await expect(page.getByLabel("Title")).toHaveAttribute("aria-invalid", "true");
      } else if (path === "/properties") {
        await expect(page.getByRole("status").filter({ hasText: /properties found/ })).toBeVisible();
      } else {
        await expect(page.getByRole("table")).toBeVisible();
      }
      await expect(page.locator("nextjs-portal").getByText(/^[1-9] Issues?$/)).toHaveCount(0);
      await page.screenshot({ path: info.outputPath(`${path.slice(1).replaceAll("/", "-")}-${width}.png`), fullPage: true, animations: "disabled", caret: "initial" });
    }
  }
  expect(browserIssues).toEqual([]);
});

test("wrong password, signed-in login redirect and local sign out", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Email").fill("qa-nonexistent@example.com");
  await page.getByLabel("Password").fill("deliberately incorrect");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: "didn’t match" })).toBeVisible();
  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page).toHaveURL(/\/app$/);
  await page.goto("/login");
  await expect(page).toHaveURL(/\/app$/);
  await page.locator("header").getByRole("button").filter({ visible: true }).last().click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/app/properties");
  await expect(page).toHaveURL(/\/login/);
});
