import { chromium } from "playwright";
import path from "path";
import fs from "fs";

const BASE = "http://localhost:3000";
const OUT = "./screenshots";
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();

async function shot(name) {
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
  console.log(`✓ ${name}`);
}

// 1. Landing page
await page.goto(BASE);
await shot("01-landing");

// 2. Login page
await page.goto(`${BASE}/auth/login`);
await shot("02-login");

// 3. Login as customer (approved - NanoCore)
await page.fill('input[type="email"]', "techdesign@nanocore.io");
await page.fill('input[type="password"]', "Customer@1");
await page.click('button[type="submit"]');
await page.waitForURL(`${BASE}/dashboard`);
await shot("03-customer-dashboard");

// 4. Onboarding step 5 – SAP General Data (navigate directly)
await page.goto(`${BASE}/onboarding/5`);
await page.waitForLoadState("networkidle");
await shot("04-onboarding-step5-sap");

// 5. Onboarding step 6 – Review (shows SAP section)
await page.goto(`${BASE}/onboarding/6`);
await page.waitForLoadState("networkidle");
await shot("05-onboarding-step6-review");

// 6. Login as admin
await page.goto(`${BASE}/api/auth/signout`);
await page.waitForURL(/signout|login/);
await page.goto(`${BASE}/auth/login`);
await page.fill('input[type="email"]', "admin@chipworks.com");
await page.fill('input[type="password"]', "Admin@1234");
await page.click('button[type="submit"]');
await page.waitForURL(`${BASE}/admin`);
await shot("06-admin-dashboard");

// 7. Admin customers list
await page.goto(`${BASE}/admin/customers`);
await page.waitForLoadState("networkidle");
await shot("07-admin-customers-list");

// 8. Admin customer detail – NanoCore (full SAP data)
const links = await page.$$('a[href*="/admin/customers/"]');
if (links.length > 0) {
  await links[0].click();
  await page.waitForLoadState("networkidle");
  await shot("08-admin-customer-detail-top");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(400);
  await shot("09-admin-customer-detail-sap-panel");
}

await browser.close();
console.log("\nAll screenshots saved to ./screenshots/");
