// End-to-end: florist flow on a phone, recipient view, edit link, old pages still work.
// Usage: npm run build && npx next start -p 3101, then: node e2e/florist.mjs <screenshot dir>
import { chromium } from "playwright-core";
const SP = process.argv[2] ?? ".";
const base = process.env.BASE ?? "http://localhost:3101";
const b = await chromium.launch({ channel: "chrome", headless: true });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: "id-ID" });
const p = await ctx.newPage();
const errs = []; const watch = (pg) => { pg.on("pageerror", (e) => errs.push(String(e))); pg.on("console", (m) => m.type() === "error" && !/favicon/.test(m.text()) && errs.push(m.text())); };
watch(p);
const ok = (name, cond) => console.log(`${cond ? "PASS" : "FAIL"} ${name}`);

await p.goto(base + "/", { waitUntil: "networkidle" });
await p.screenshot({ path: `${SP}/a0-home.png` });
await p.click("text=Mulai merangkai"); await p.waitForURL("**/create"); await p.waitForLoadState("networkidle");
await p.click("text=Tisu putih"); await p.screenshot({ path: `${SP}/a1-paper.png` });
await p.click("text=Lanjut");
ok("next disabled with 0 flowers", await p.locator("button:has-text('Lanjut')").isDisabled());
for (const k of ["Peoni merah", "Mawar taman", "Mawar pink", "Mawar merah tua", "Mawar peach", "Anemon merah"]) await p.click(`button[aria-label="+ ${k}"]`);
await p.waitForTimeout(700); await p.screenshot({ path: `${SP}/a2-flowers.png` });
// Keyboard: remove the last flower with its button, then add it back
await p.getByRole("button", { name: "Lepas Anemon merah" }).focus(); await p.keyboard.press("Enter");
ok("remove button takes a flower out", (await p.getByRole("button", { name: /^Lepas / }).count()) === 5);
ok("focus stays on a remove button", await p.evaluate(() => document.activeElement?.getAttribute("aria-label")?.startsWith("Lepas") === true));
await p.click('button[aria-label="+ Anemon merah"]');
ok("6 flowers on canvas", (await p.locator("svg[role=img] image[href^='/flowers/'][href*='rose'], svg[role=img] image[href*='peony'], svg[role=img] image[href*='anemone']").count()) === 6);
await p.click("text=Lanjut"); await p.click("text=Pita krem"); await p.waitForTimeout(300);
await p.screenshot({ path: `${SP}/a3-ribbon.png` });
await p.click("text=Lanjut");
await p.fill("#to", "Sari"); await p.click("button:has-text('Terima kasih')");
const ideaFree = await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.textContent === "Butuh ide kalimat?"); b.scrollIntoView({ block: "end" }); const r = b.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b; });
ok("idea button not covered by the sticky nav", ideaFree);
await p.click("text=Butuh ide kalimat?"); await p.fill("#from", "Budi");
ok("idea filled the message", (await p.inputValue("#msg")).length > 10);
await p.screenshot({ path: `${SP}/a4-card.png` });
await p.click("text=Lanjut"); await p.waitForTimeout(400);
await p.click("text=Simpan & dapatkan link");
await p.getByText("Link untuk penerima").waitFor({ timeout: 15000 });
const share = await p.locator("input[readonly]").nth(0).inputValue();
const edit = await p.locator("input[readonly]").nth(1).inputValue();
ok("share link", /\/b\/[a-z0-9]{10}$/.test(share)); ok("edit link with token", /#t=[A-Za-z0-9_-]{43}$/.test(edit));
await p.screenshot({ path: `${SP}/a5-saved.png` });

const r = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: "en-US" })).newPage(); watch(r);
await r.goto(share, { waitUntil: "networkidle" });
ok("envelope shows recipient", await r.getByText("Ada titipan untuk Sari").isVisible());
await r.screenshot({ path: `${SP}/a6-envelope.png` });
await r.click("text=ketuk untuk membuka"); await r.waitForTimeout(2600);
ok("card shows sender", await r.getByText("— Budi").isVisible());
ok("greeting appears once on the card", (await r.locator("article").innerText()).split("Untuk Sari,").length === 2);
await r.screenshot({ path: `${SP}/a7-open.png`, fullPage: true });

const e = await ctx.newPage(); watch(e);
await e.goto(edit, { waitUntil: "networkidle" });
await e.getByRole("heading", { name: "Pilih kertasmu" }).waitFor({ timeout: 10000 });
for (let i = 0; i < 4; i++) await e.click("text=Lanjut");
await e.click("text=Simpan perubahan"); await e.getByText("Link untuk penerima").waitFor({ timeout: 15000 });
ok("edit saved", true);

// Credits page lists every photo with a licence link
await r.goto(base + "/credits", { waitUntil: "networkidle" });
ok("credits page lists photos", (await r.locator("main li").count()) >= 18);
// An old drawn (svg) bouquet still opens, if one is given
if (process.env.SVG_SLUG) {
  await r.goto(`${base}/b/${process.env.SVG_SLUG}`, { waitUntil: "networkidle" });
  await r.getByRole("button", { name: /Tap to open|Ketuk untuk membuka/ }).click();
  await r.waitForTimeout(1500);
  ok("old svg bouquet opens", (await r.locator("svg[role=img] g[data-stem]").count()) > 0);
  if (process.env.SVG_EDIT) {
    const se = await ctx.newPage(); await se.goto(process.env.SVG_EDIT, { waitUntil: "networkidle" });
    await se.getByRole("tab").first().waitFor({ timeout: 10000 });
    ok("svg edit keeps the classic look", await se.evaluate(() => !!document.querySelector(".bg-gradient-to-br.from-pink-50")));
  }
}
for (const path of ["/for/shark-flower"]) { const res = await r.goto(base + path); ok(`legacy ${path} 200`, res.status() === 200); }
console.log("errors:", errs.length ? errs : "none");
await b.close();
