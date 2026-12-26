// Usage: npm run build && npx next start -p 3101, then: npm run e2e -- <screenshot dir>
// Uses the installed Google Chrome (no browser download).
// End-to-end: create a bouquet on mobile, drag a flower, save, open as recipient, edit, report.
import { chromium } from "playwright-core";
const SP = process.argv[2];
const base = process.env.BASE ?? "http://localhost:3101";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, locale: "id-ID" });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

await page.goto(base + "/create", { waitUntil: "networkidle" });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
console.log("create overflow px:", overflow);
await page.screenshot({ path: `${SP}/c1-create.png` });

// Clear, add 3 flowers, auto-arrange
await page.getByRole("button", { name: "Kosongkan" }).click();
await page.getByRole("button", { name: "+ Mawar" }).click();
await page.getByRole("button", { name: "+ Tulip" }).click();
await page.getByRole("button", { name: "+ Daun eukaliptus" }).click();
const heads = page.locator("svg[role=img] g[data-stem]");
console.log("stems after add:", await heads.count());

// Drag: find the stem actually under the pointer, then check it moved ~60px.
await page.locator("svg[role=img]").scrollIntoViewIfNeeded();
const target = await heads.nth(1).boundingBox();
const px = target.x + target.width / 2, py = target.y + target.height / 2;
const idx = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("[data-stem]")?.getAttribute("data-stem"), [px, py]);
const pos = () => page.locator(`svg[role=img] g[data-stem="${idx}"]`).getAttribute("transform").then((t) => t.match(/translate\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number));
const [x0] = await pos();
const canvasW = (await page.locator("svg[role=img]").boundingBox()).width;
await page.mouse.move(px, py);
await page.mouse.down();
await page.mouse.move(px + 60, py + 10, { steps: 6 });
await page.mouse.up();
const [x1] = await pos();
const expected = 60 * (300 / canvasW);
console.log("drag moved:", idx !== undefined && Math.abs((x1 - x0) - expected) < 3, `(stem ${idx}, dx=${(x1 - x0).toFixed(1)}, expected ${expected.toFixed(1)})`);
await page.screenshot({ path: `${SP}/c2-dragged.png` });
await page.getByRole("button", { name: "Atur otomatis" }).click();

// Message tab
await page.getByRole("tab", { name: "Ucapan" }).click();
await page.getByPlaceholder("Nama penerima").fill("Sari");
await page.getByPlaceholder("Nama kamu").fill("Budi");
await page.screenshot({ path: `${SP}/c3a-bottom.png` });
await page.getByRole("button", { name: /Buatkan ucapan/ }).click();
const msg = await page.locator("textarea").inputValue();
console.log("generated message starts:", JSON.stringify(msg.slice(0, 30)));
await page.screenshot({ path: `${SP}/c3-message.png` });

await page.getByRole("button", { name: "Simpan & bagikan" }).click();
await page.getByText("Buketmu siap!").waitFor({ timeout: 10000 });
const inputs = page.locator("input[readonly]");
const shareUrl = await inputs.nth(0).inputValue();
const editUrl = await inputs.nth(1).inputValue();
console.log("share:", shareUrl, "edit has token:", /#t=[A-Za-z0-9_-]{43}$/.test(editUrl));
await page.screenshot({ path: `${SP}/c4-done.png` });

// Recipient in a fresh context (English browser, but bouquet is Indonesian)
const rctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: "en-US" });
const r = await rctx.newPage();
r.on("pageerror", (e) => errors.push(String(e)));
await r.goto(shareUrl);
const robots = await r.locator('meta[name="robots"]').getAttribute("content");
console.log("robots:", robots);
await r.screenshot({ path: `${SP}/r1-gift.png` });
await r.getByRole("button", { name: /Ketuk untuk membuka/ }).click();
await r.waitForTimeout(2500);
await r.screenshot({ path: `${SP}/r2-open.png`, fullPage: true });

// Edit with token, wrong token
await page.goto(editUrl);
await page.getByRole("button", { name: "Simpan perubahan" }).waitFor({ timeout: 10000 });
console.log("edit page loaded with token: yes");
const bad = await ctx.newPage();
await bad.goto(editUrl.replace(/#t=.*/, "#t=" + "A".repeat(43)));
await bad.getByText("Link edit tidak valid").waitFor({ timeout: 8000 }).then(() => console.log("wrong token shows error: true"), () => console.log("wrong token shows error: false"));
// Edit and save: change recipient
await page.getByRole("tab", { name: "Ucapan" }).click();
await page.getByPlaceholder("Nama penerima").fill("Sari Updated");
await page.getByRole("button", { name: "Simpan perubahan" }).click();
await page.getByText("Buketmu siap!").waitFor({ timeout: 10000 });
await r.goto(shareUrl);
console.log("update visible to recipient:", await r.getByText("Sari Updated").first().isVisible());

// Desktop shots
const d = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: "id-ID" });
const dp = await d.newPage();
await dp.goto(base + "/create");
await dp.screenshot({ path: `${SP}/d1-create.png` });
await dp.goto(shareUrl);
await dp.getByRole("button", { name: /Ketuk untuk membuka/ }).click();
await dp.waitForTimeout(2500);
await dp.screenshot({ path: `${SP}/d2-open.png` });
await dp.goto(base + "/for/shark-flower");
await dp.waitForTimeout(1500);
await dp.screenshot({ path: `${SP}/d3-shark.png` });

console.log("errors:", errors.length ? errors : "none");
await browser.close();
