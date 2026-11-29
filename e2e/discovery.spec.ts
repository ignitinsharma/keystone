import { expect, test } from "@playwright/test";
import { qaDatabase } from "../scripts/qa-database";
import { formatINR } from "../src/lib/format";

test("landing discovery, city counts and hero search agree with SQL", async ({ page }) => {
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const db = qaDatabase();
  try {
    const homes = await db`select city, type, slug from properties where status <> 'draft' order by created_at desc, slug`;
    const [{ rooms }] = await db`select count(*)::int rooms from units join properties on units.property_id=properties.id where properties.status <> 'draft'`;
    const cities = [...new Set(homes.map((home) => String(home.city)))];
    const types = [...new Set(homes.map((home) => String(home.type)))];
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    const rail = page.getByRole("list", { name: "Featured homes" });
    await expect(rail.getByRole("listitem")).toHaveCount(Math.min(6, homes.length));
    for (const city of cities) {
      const count = homes.filter((home) => home.city === city).length;
      const tile = page.locator(`main a[href="/properties?city=${encodeURIComponent(city)}"]`);
      await expect(tile).toContainText(`${count} ${count === 1 ? "property" : "properties"}`);
    }
    for (const [label, total] of [["Listed properties", homes.length], ["Rental units", rooms], ["Cities", cities.length]]) {
      await expect(page.getByText(String(label), { exact: true }).locator("..").locator('dd [aria-hidden="true"]')).toHaveText(String(total));
    }
    await expect(page.getByRole("link", { name: "Try the demo" })).toHaveAttribute("href", "/login");
    for (const city of ["", ...cities]) {
      for (const type of ["", ...types]) {
        if (new URL(page.url()).pathname !== "/") await page.goBack();
        await page.getByLabel("City", { exact: true }).selectOption(city);
        await page.getByLabel("Property type", { exact: true }).selectOption(type);
        await page.getByRole("button", { name: "Search", exact: true }).press("Enter");
        await expect(page).toHaveURL(/\/properties\?/);
        const params = new URL(page.url()).searchParams;
        expect(params.get("city")).toBe(city);
        expect(params.get("type")).toBe(type);
        const total = homes.filter((home) => (!city || home.city === city) && (!type || home.type === type)).length;
        await expect(page.getByRole("status").filter({ hasText: /propert.*found/ })).toHaveText(`${total} ${total === 1 ? "property" : "properties"} found${city ? ` in ${city}` : ""}`);
      }
    }
  } finally {
    await db.end({ timeout: 1 });
  }
});

test("dashboard figures and six-month revenue agree with SQL", async ({ page }) => {
  const db = qaDatabase();
  try {
    const [kpi] = await db`select
      (select count(*)::int from units join properties on properties.id = units.property_id where properties.status <> 'draft') as units,
      (select count(*)::int from units join properties on properties.id = units.property_id where properties.status <> 'draft' and units.status = 'occupied') as occupied,
      (select count(*)::int from maintenance_requests where status <> 'done') as maintenance,
      (select count(*)::int from inquiries where status = 'new') as inquiries,
      (select count(*)::int from rent_payments where status <> 'paid' and due_date < (now() at time zone 'Asia/Kolkata')::date) as overdue_count,
      (select coalesce(sum(amount), 0)::int from rent_payments where status <> 'paid' and due_date < (now() at time zone 'Asia/Kolkata')::date) as overdue`;
    const series = await db`select to_char(months.start, 'Mon YYYY') as month,
      (select coalesce(sum(amount),0)::int from rent_payments where status = 'paid' and date_trunc('month', paid_at at time zone 'Asia/Kolkata') = months.start) as amount
      from generate_series(date_trunc('month', now() at time zone 'Asia/Kolkata') - interval '5 months',
        date_trunc('month', now() at time zone 'Asia/Kolkata'), interval '1 month') as months(start) order by months.start`;
    await page.goto("/login");
    await page.getByRole("button", { name: "Try the demo" }).click();
    await expect(page).toHaveURL(/\/app$/);
    const values = [
      ["Occupancy", `${Math.round(kpi.occupied / kpi.units * 100)}%`],
      ["Monthly revenue", formatINR(series.at(-1)?.amount ?? 0)],
      ["Overdue rent", formatINR(kpi.overdue)],
      ["Open maintenance", String(kpi.maintenance)],
      ["New inquiries", String(kpi.inquiries)],
    ];
    for (const [label, value] of values) {
      await expect(page.locator("dt").filter({ hasText: label }).locator("..").locator("dd").first()).toHaveText(value);
    }
    await expect(page.getByText(`${kpi.overdue_count} overdue payments`, { exact: true })).toBeVisible();
    await expect(page.getByText("Paid rent over six months:", { exact: false })).toHaveText(`Paid rent over six months: ${series.map(({ month, amount }) => `${month}: ${formatINR(amount)}`).join("; ")}.`);
    await expect.poll(() => page.locator(".recharts-bar-rectangle path").count()).toBeGreaterThan(0);
    await expect(page.getByRole("link", { name: "View rent" })).toHaveAttribute("href", "/app/rent");
    await expect(page.getByRole("link", { name: "Open inbox" })).toHaveAttribute("href", "/app/inquiries");
  } finally {
    await db.end({ timeout: 1 });
  }
});

test("public pagination, detail gallery and mobile Sheets", async ({ page }) => {
  await page.goto("/properties?sort=price_desc");
  await page.getByRole("link", { name: "Next", exact: true }).click();
  await expect(page).toHaveURL(/sort=price_desc.*page=2/);
  await page.goBack();
  await expect(page.getByLabel("Sort").filter({ visible: true })).toHaveValue("price_desc");
  const href = await page.locator('main article a[href^="/properties/"]').first().getAttribute("href");
  await page.goto(href!);
  await expect(page.getByRole("table", { name: "Rental units" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Amenities" })).toBeVisible();
  await expect(page.getByRole("link", { name: "View on OpenStreetMap" })).toHaveAttribute("href", /^https:\/\/www.openstreetmap.org\//);
  await page.getByRole("button", { name: "Show all photos" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.setViewportSize({ width: 390, height: 900 });
  await page.getByRole("button", { name: "Request a visit" }).click();
  await expect(page.getByRole("dialog").getByRole("button", { name: "Send request" })).toBeVisible();
  await page.goto("/properties");
  await page.getByRole("button", { name: "Filters" }).click();
  await page.getByRole("dialog").getByLabel("City", { exact: true }).selectOption("Pune");
  await expect(page).toHaveURL(/city=Pune/);
  await expect(page.getByRole("dialog").getByLabel("City", { exact: true })).toHaveValue("Pune");
  expect((await page.goto("/properties/qa-no-such-property"))?.status()).toBe(404);
});
