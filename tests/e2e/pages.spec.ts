import { test, expect, type Page } from "@playwright/test";
import seo from "../../src/config/seo-pages.json" with { type: "json" };

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}

// HMRC requirement: the only word for Ledgeraa's status is "recognised", and a
// page whose content mentions MTD or HMRC shows the notice, exactly once.
const MTD = /\bHMRC\b|\bMTD\b|Making Tax Digital/;
const BANNED =
  /\b(approved|approval|accredited|accreditation|certified|certification|endorsed|compatible|compliant)\b|HMRC-recognised|MTD-ready/i;

async function checkRecognitionRules(page: Page) {
  const notice = page.getByTestId("recognition-notice");
  if (MTD.test(await page.locator("main").innerText())) await expect(notice).toHaveCount(1);
  else await expect(notice).toHaveCount(0);
  const sentences = (await page.locator("body").innerText()).split(/(?<=[.!?])\s+|\n+/);
  expect(sentences.filter((s) => MTD.test(s) && BANNED.test(s))).toEqual([]);
}

for (const { path, title } of seo.pages) {
  test(`renders ${path}`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(page.locator("h1").first()).toBeVisible();
    await checkRecognitionRules(page);
    expect(errors).toEqual([]);
  });
}

test("unknown path renders the 404 page", async ({ page }) => {
  await page.goto("/no-such-page");
  await expect(page).toHaveTitle(seo.notFound.title);
  await checkRecognitionRules(page);
});

test("internal links point at real pages", async ({ page }) => {
  const known = new Set([...seo.pages.map((p) => p.path), "/sitemap.xml", "/.well-known/security.txt"]);
  const broken: string[] = [];
  for (const { path } of seo.pages) {
    await page.goto(path);
    for (const link of await page.locator('a[href^="/"]').all()) {
      const href = (await link.getAttribute("href")) ?? "";
      if (!known.has(href.split(/[?#]/)[0] || "/")) broken.push(`${path} -> ${href}`);
    }
  }
  expect(broken).toEqual([]);
});
