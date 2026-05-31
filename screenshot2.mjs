import { chromium } from "playwright";
import fs from "fs";

const BASE = "http://localhost:3000";
const OUT = "./screenshots";
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();

// Login as admin
await page.goto(`${BASE}/auth/login`);
await page.fill('input[type="email"]', "admin@chipworks.com");
await page.fill('input[type="password"]', "Admin@1234");
await page.click('button[type="submit"]');
await page.waitForURL(`${BASE}/admin`);

// Navigate directly to NanoCore's detail page
await page.goto(`${BASE}/admin/customers/cmptl5giw0002gq4paaadp7v3`);
await page.waitForLoadState("networkidle");

// Screenshot SAP General Data section (scroll to it)
await page.evaluate(() => {
  const el = document.querySelector('h2');
  const allH2 = [...document.querySelectorAll('h2')];
  const sapH2 = allH2.find(h => h.textContent.includes('SAP General Data'));
  if (sapH2) sapH2.scrollIntoView({ behavior: 'instant', block: 'start' });
});
await page.waitForTimeout(400);
await page.screenshot({ path: `${OUT}/10-admin-sap-general-data-section.png`, fullPage: false });
console.log("✓ 10-admin-sap-general-data-section");

// Scroll to SAP Master Data Entry panel
await page.evaluate(() => {
  const allH2 = [...document.querySelectorAll('h2')];
  const sapH2 = allH2.find(h => h.textContent.includes('SAP Master Data Entry'));
  if (sapH2) sapH2.scrollIntoView({ behavior: 'instant', block: 'start' });
});
await page.waitForTimeout(400);
await page.screenshot({ path: `${OUT}/11-admin-sap-master-data-panel.png`, fullPage: false });
console.log("✓ 11-admin-sap-master-data-panel");

// Expand Company Code section and scroll into it
await page.evaluate(() => window.scrollBy(0, 200));
await page.waitForTimeout(300);
await page.screenshot({ path: `${OUT}/12-admin-sap-company-code.png`, fullPage: false });
console.log("✓ 12-admin-sap-company-code");

// Click Generate Payload button
const btn = page.locator('button', { hasText: 'Generate Payload' });
await btn.scrollIntoViewIfNeeded();
await btn.click();
await page.waitForTimeout(1200);
await page.screenshot({ path: `${OUT}/13-admin-sap-bapi-payload.png`, fullPage: false });
console.log("✓ 13-admin-sap-bapi-payload");

await browser.close();
console.log("\nDone.");
